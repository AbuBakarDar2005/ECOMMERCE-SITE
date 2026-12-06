import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { FrameDiagramSVG } from '../common/FrameDiagramSVG';

export function CartDrawer() {
  const {
    items,
    subtotal,
    discountAmount,
    drawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#FAF8F5] h-full flex flex-col shadow-2xl border-l border-hairline">
        <div className="px-6 py-4 bg-white border-b border-hairline flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#2C4A3E]" />
            <h2 className="font-serif text-2xl font-semibold">Your Optical Bag</h2>
          </div>
          <button
            onClick={() => setDrawerOpen(false)}
            className="p-2 rounded-full hover:bg-stone-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 space-y-4">
              <p className="font-serif text-2xl text-muted">Your bag is empty</p>
              <p className="text-sm text-muted">
                Explore handcrafted eyeglasses, polarized sunglasses, or build a Free Home Try-On kit.
              </p>
              <Link
                to="/shop"
                onClick={() => setDrawerOpen(false)}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#1A1917] text-white text-sm font-semibold"
              >
                Browse Frames <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            items.map((item) => {
              const lensPkg = Number(item.lensConfig?.lensPackagePrice || 0);
              const coats = (item.lensConfig?.coatings || []).reduce(
                (s, c) => s + Number(c.price || 0),
                0
              );
              const lineUnit = item.unitPrice + lensPkg + coats;
              return (
                <div
                  key={item.lineId}
                  className="bg-white p-4 rounded-xl border border-hairline flex gap-3.5"
                >
                  <div className="w-24 h-20 rounded-lg bg-[#F5F0E8] p-2 shrink-0 flex items-center justify-center">
                    <FrameDiagramSVG
                      frameShape={item.frameShape}
                      category={item.category}
                      colorHex={item.variant.colorHex}
                      secondaryHex={item.variant.secondaryHex}
                      lensTintHex={item.variant.lensTintHex}
                      lensOpacity={item.variant.lensOpacity}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-serif text-lg font-semibold leading-tight truncate">
                          {item.productName}
                        </h4>
                        <p className="text-xs text-muted">{item.variant.colorName}</p>
                      </div>
                      <button
                        onClick={() => removeItem(item.lineId)}
                        className="text-muted hover:text-red-600 p-1"
                        title="Remove"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-1.5 text-[11px] text-muted space-y-0.5">
                      <p className="capitalize">
                        Rx: <span className="font-medium text-ink">{(item.lensConfig?.rxType || 'non_rx').replace('_', ' ')}</span>
                        {item.lensConfig?.lensIndex && ` · ${item.lensConfig.lensIndex}`}
                      </p>
                      {item.lensConfig?.coatings?.length > 0 && (
                        <p className="truncate">
                          +{item.lensConfig.coatings.map((c) => c.name).join(', ')}
                        </p>
                      )}
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-hairline rounded-full bg-[#FAF8F5]">
                        <button
                          onClick={() => updateQuantity(item.lineId, item.quantity - 1)}
                          className="p-1.5 hover:text-[#2C4A3E]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.lineId, item.quantity + 1)}
                          className="p-1.5 hover:text-[#2C4A3E]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                      <span className="font-semibold text-sm">
                        ${(lineUnit * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 bg-white border-t border-hairline space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-muted">Subtotal</span>
              <span className="font-semibold">${subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-sm text-[#2C4A3E]">
                <span>Promo Discount</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <Link
                to="/cart"
                onClick={() => setDrawerOpen(false)}
                className="text-center py-2.5 rounded-full border border-ink text-sm font-semibold hover:bg-stone-100"
              >
                View Bag
              </Link>
              <Link
                to="/checkout"
                onClick={() => setDrawerOpen(false)}
                className="text-center py-2.5 rounded-full bg-[#2C4A3E] text-white text-sm font-semibold hover:bg-[#21382f]"
              >
                Checkout
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
