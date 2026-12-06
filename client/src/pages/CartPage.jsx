import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, Tag, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FrameDiagramSVG } from '../components/common/FrameDiagramSVG';

export function CartPage() {
  const {
    items,
    subtotal,
    coupon,
    discountAmount,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
  } = useCart();
  const { addToast } = useToast();
  const [promoCode, setPromoCode] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (!promoCode.trim()) return;
    setApplying(true);
    try {
      const res = await applyCoupon(promoCode.trim());
      addToast(`Promo ${res.coupon.code} applied (-$${res.discountAmount})`);
      setPromoCode('');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setApplying(false);
    }
  };

  const discounted = Math.max(0, subtotal - discountAmount);
  const shipping = discounted >= 95 || items.length === 0 ? 0 : 9;
  const estTax = Number((discounted * 0.08).toFixed(2));
  const total = Number((discounted + shipping + estTax).toFixed(2));

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <h1 className="font-serif text-4xl font-semibold">Your Optical Bag Is Empty</h1>
        <p className="text-sm text-muted">
          Configure prescription eyeglasses, polarized sunglasses, or daily contacts to begin checkout.
        </p>
        <div className="flex justify-center gap-3">
          <Link to="/shop" className="px-7 py-3 rounded-full bg-[#1A1917] text-white text-sm font-semibold">
            Shop Frames
          </Link>
          <Link to="/home-try-on" className="px-7 py-3 rounded-full border border-ink text-sm font-semibold">
            Free Home Try-On
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-4xl font-semibold mb-8">Shopping Bag</h1>

      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {items.map((item) => {
            const lensPkg = Number(item.lensConfig?.lensPackagePrice || 0);
            const coats = (item.lensConfig?.coatings || []).reduce(
              (s, c) => s + Number(c.price || 0),
              0
            );
            const lineUnit = item.unitPrice + lensPkg + coats;
            const rxSnap = item.lensConfig?.prescriptionSnapshot;

            return (
              <div key={item.lineId} className="bg-white p-5 rounded-2xl border border-hairline flex flex-col sm:flex-row gap-5">
                <div className="w-full sm:w-40 h-28 rounded-xl bg-[#F4EFE6] p-3 flex items-center justify-center shrink-0">
                  <FrameDiagramSVG
                    frameShape={item.frameShape}
                    category={item.category}
                    colorHex={item.variant.colorHex}
                    secondaryHex={item.variant.secondaryHex}
                    lensTintHex={item.variant.lensTintHex}
                    lensOpacity={item.variant.lensOpacity}
                  />
                </div>

                <div className="flex-1 space-y-2">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <Link to={`/product/${item.slug}`} className="font-serif text-2xl font-semibold hover:text-[#2C4A3E]">
                        {item.productName}
                      </Link>
                      <p className="text-xs text-muted">
                        Color: <strong className="text-ink">{item.variant.colorName}</strong> · SKU {item.sku}
                      </p>
                    </div>
                    <button onClick={() => removeItem(item.lineId)} className="text-muted hover:text-red-600 p-1">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Lens Summary */}
                  <div className="bg-[#FAF8F5] p-3 rounded-xl border border-hairline/70 text-xs space-y-1">
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      <span>
                        <strong>Vision:</strong> {(item.lensConfig?.rxType || 'non_rx').replace('_', ' ')}
                      </span>
                      {item.lensConfig?.lensIndex && (
                        <span>
                          <strong>Lens:</strong> {item.lensConfig.lensIndex}
                        </span>
                      )}
                      {item.lensConfig?.tintOption && item.lensConfig.tintOption !== 'Clear' && (
                        <span>
                          <strong>Tint:</strong> {item.lensConfig.tintOption}
                        </span>
                      )}
                    </div>
                    {rxSnap?.od && (
                      <p className="text-muted">
                        OD: {rxSnap.od.sph} / {rxSnap.od.cyl ?? 0} · OS: {rxSnap.os?.sph} / {rxSnap.os?.cyl ?? 0}
                        {rxSnap.pd ? ` · PD ${rxSnap.pd}mm` : ''}
                      </p>
                    )}
                    {item.lensConfig?.coatings?.length > 0 && (
                      <p className="text-[#2C4A3E]">
                        Coatings: {item.lensConfig.coatings.map((c) => `${c.name} (+$${c.price})`).join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <div className="inline-flex items-center border border-hairline rounded-full bg-[#FAF8F5]">
                      <button onClick={() => updateQuantity(item.lineId, item.quantity - 1)} className="p-2">
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.lineId, item.quantity + 1)} className="p-2">
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="font-serif text-2xl font-bold">
                      ${(lineUnit * item.quantity).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-hairline space-y-5 sticky top-28">
            <h2 className="font-serif text-2xl font-semibold">Order Summary</h2>

            {/* Promo Form */}
            <form onSubmit={handleApplyPromo} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-muted absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo (VISION15, WELCOME10)"
                  className="w-full pl-8 pr-3 py-2 rounded-full border border-hairline text-xs bg-[#FAF8F5]"
                />
              </div>
              <button
                type="submit"
                disabled={applying}
                className="px-4 py-2 rounded-full bg-[#1A1917] text-white text-xs font-semibold"
              >
                Apply
              </button>
            </form>

            {coupon && (
              <div className="flex items-center justify-between text-xs bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-lg text-emerald-950">
                <span>Applied: <strong>{coupon.code}</strong></span>
                <button onClick={removeCoupon} className="underline">Remove</button>
              </div>
            )}

            <div className="space-y-2.5 text-sm border-t border-hairline pt-4">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#2C4A3E] font-medium">
                  <span>Discount</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Estimated Tax</span>
                <span>${estTax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base border-t border-hairline pt-3">
                <span>Estimated Total</span>
                <span className="font-serif text-2xl font-bold">${total.toFixed(2)}</span>
              </div>
            </div>

            <Link
              to="/checkout"
              className="w-full py-3.5 rounded-full bg-[#2C4A3E] text-white text-sm font-semibold hover:bg-[#21382f] transition flex items-center justify-center gap-2"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </Link>

            <div className="flex items-center gap-2 text-xs text-muted justify-center">
              <ShieldCheck className="w-4 h-4 text-[#2C4A3E]" />
              <span>HSA / FSA Cards Accepted · 30-Day Free Returns</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
