import { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { apiRequest } from '../api/client';

const CartContext = createContext(null);

const CART_STORAGE_KEY = 'lumen_cart_v1';
const TRYON_STORAGE_KEY = 'lumen_tryon_v1';

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(CART_STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [tryOnKit, setTryOnKit] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(TRYON_STORAGE_KEY)) || [];
    } catch {
      return [];
    }
  });

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [coupon, setCoupon] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem(TRYON_STORAGE_KEY, JSON.stringify(tryOnKit));
  }, [tryOnKit]);

  const subtotal = useMemo(() => {
    return Number(
      items
        .reduce((sum, item) => {
          const lensPkg = Number(item.lensConfig?.lensPackagePrice || 0);
          const coats = (item.lensConfig?.coatings || []).reduce(
            (s, c) => s + Number(c.price || 0),
            0
          );
          return sum + (item.unitPrice + lensPkg + coats) * item.quantity;
        }, 0)
        .toFixed(2)
    );
  }, [items]);

  // Re-validate coupon if subtotal changes
  useEffect(() => {
    if (!coupon) {
      setDiscountAmount(0);
      return;
    }
    if (subtotal === 0) {
      setCoupon(null);
      setDiscountAmount(0);
      return;
    }
    apiRequest('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code: coupon.code, subtotal }),
    })
      .then((res) => setDiscountAmount(res.discountAmount))
      .catch(() => {
        setCoupon(null);
        setDiscountAmount(0);
      });
  }, [subtotal, coupon?.code]);

  const addToCart = (product, variant, lensConfig = { rxType: 'non_rx', rxSource: 'none' }, quantity = 1) => {
    const unitPrice = product.basePrice + (variant.priceAdjustment || 0);
    const configKey = JSON.stringify(lensConfig);
    const lineId = `${product._id}::${variant.sku}::${configKey}`;

    setItems((prev) => {
      const existing = prev.find((i) => i.lineId === lineId);
      if (existing) {
        return prev.map((i) =>
          i.lineId === lineId ? { ...i, quantity: i.quantity + quantity } : i
        );
      }
      return [
        ...prev,
        {
          lineId,
          productId: product._id,
          slug: product.slug,
          productName: product.name,
          category: product.category,
          frameShape: product.frameShape,
          sku: variant.sku,
          variant: {
            colorName: variant.colorName,
            colorHex: variant.colorHex,
            secondaryHex: variant.secondaryHex,
            lensTintHex: variant.lensTintHex,
            lensOpacity: variant.lensOpacity,
            sku: variant.sku,
          },
          unitPrice,
          quantity,
          lensConfig,
        },
      ];
    });
    setDrawerOpen(true);
  };

  const updateQuantity = (lineId, qty) => {
    if (qty <= 0) {
      removeItem(lineId);
      return;
    }
    setItems((prev) => prev.map((i) => (i.lineId === lineId ? { ...i, quantity: qty } : i)));
  };

  const removeItem = (lineId) => {
    setItems((prev) => prev.filter((i) => i.lineId !== lineId));
  };

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
    setDiscountAmount(0);
  };

  const applyCoupon = async (code) => {
    const res = await apiRequest('/coupons/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotal }),
    });
    setCoupon(res.coupon);
    setDiscountAmount(res.discountAmount);
    return res;
  };

  const removeCoupon = () => {
    setCoupon(null);
    setDiscountAmount(0);
  };

  const toggleTryOnFrame = (product) => {
    const exists = tryOnKit.some((p) => p._id === product._id);
    if (exists) {
      setTryOnKit((prev) => prev.filter((p) => p._id !== product._id));
      return { action: 'removed' };
    }
    if (tryOnKit.length >= 5) {
      return { action: 'limit_reached' };
    }
    setTryOnKit((prev) => [...prev, product]);
    return { action: 'added' };
  };

  const clearTryOnKit = () => setTryOnKit([]);

  const totalCount = items.reduce((acc, i) => acc + i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        totalCount,
        subtotal,
        coupon,
        discountAmount,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        applyCoupon,
        removeCoupon,
        tryOnKit,
        toggleTryOnFrame,
        clearTryOnKit,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
