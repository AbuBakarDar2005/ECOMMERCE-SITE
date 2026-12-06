import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, CreditCard, ShieldCheck, Truck, Printer } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../api/client';

export function CheckoutPage() {
  const { user } = useAuth();
  const { items, subtotal, coupon, discountAmount, clearCart } = useCart();
  const { addToast } = useToast();

  const defaultAddr = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0];

  const [shippingAddress, setShippingAddress] = useState({
    fullName: defaultAddr?.fullName || user?.name || '',
    email: user?.email || '',
    phone: defaultAddr?.phone || user?.phone || '',
    street: defaultAddr?.street || '',
    city: defaultAddr?.city || '',
    state: defaultAddr?.state || '',
    postalCode: defaultAddr?.postalCode || '',
    country: defaultAddr?.country || 'United States',
  });

  const [shippingMethod, setShippingMethod] = useState('standard');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const discounted = Math.max(0, subtotal - discountAmount);
  const shippingCost =
    shippingMethod === 'in_store' ? 0 : shippingMethod === 'express' ? 18 : discounted >= 95 ? 0 : 9;
  const taxAmount = Number((discounted * 0.08).toFixed(2));
  const total = Number((discounted + shippingCost + taxAmount).toFixed(2));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      const payload = {
        items: items.map((i) => ({
          productId: i.productId,
          sku: i.sku,
          quantity: i.quantity,
          lensConfig: i.lensConfig,
        })),
        shippingAddress,
        shippingMethod,
        paymentMethod,
        couponCode: coupon?.code || '',
        orderType: 'purchase',
      };

      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      setPlacedOrder(res.order);
      clearCart();
      addToast(`Order ${res.order.orderNumber} confirmed!`);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-14">
        <div className="bg-white rounded-3xl border border-hairline p-8 sm:p-10 space-y-6 shadow-sm">
          <div className="flex items-center gap-3 text-[#2C4A3E]">
            <CheckCircle2 className="w-9 h-9" />
            <div>
              <p className="text-xs uppercase tracking-widest font-semibold">Order Confirmed</p>
              <h1 className="font-serif text-3xl font-semibold text-ink">
                Thank you, {placedOrder.shippingAddress.fullName}
              </h1>
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-4 bg-[#FAF8F5] p-4 rounded-2xl border border-hairline text-xs">
            <div>
              <span className="text-muted block">Order Number</span>
              <strong className="text-sm text-ink">{placedOrder.orderNumber}</strong>
            </div>
            <div>
              <span className="text-muted block">Lab Rx Status</span>
              <strong className="text-sm text-[#2C4A3E] capitalize">
                {placedOrder.rxVerificationStatus.replace(/_/g, ' ')}
              </strong>
            </div>
            <div>
              <span className="text-muted block">Total Paid</span>
              <strong className="text-sm text-ink">${placedOrder.totalAmount.toFixed(2)}</strong>
            </div>
          </div>

          <div className="space-y-2 text-sm">
            <p className="font-semibold">Itemized Optical Summary (HSA/FSA Ready)</p>
            {placedOrder.items.map((it) => (
              <div key={it._id} className="flex justify-between py-2 border-b border-hairline text-xs">
                <div>
                  <span className="font-semibold text-ink">{it.productName}</span> ({it.variant.colorName}) × {it.quantity}
                  <span className="block text-muted">
                    {it.lensConfig?.rxType?.replace('_', ' ')} · {it.lensConfig?.lensIndex}
                  </span>
                </div>
                <span className="font-semibold">${it.itemTotal.toFixed(2)}</span>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to={`/track-order?order=${placedOrder.orderNumber}`}
              className="px-6 py-2.5 rounded-full bg-[#2C4A3E] text-white text-sm font-semibold"
            >
              Track Optical Lab Progress
            </Link>
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-hairline text-sm font-semibold hover:bg-stonewarm"
            >
              <Printer className="w-4 h-4" /> Print HSA/FSA Receipt
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold">Nothing to Checkout</h1>
        <Link to="/shop" className="inline-block px-6 py-2.5 rounded-full bg-[#1A1917] text-white text-sm">
          Browse Eyewear
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="font-serif text-4xl font-semibold mb-8">Optical Checkout</h1>

      <form onSubmit={handleSubmit} className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Info */}
          <div className="bg-white p-6 rounded-2xl border border-hairline space-y-4">
            <h2 className="font-serif text-2xl font-semibold">1. Shipping Details</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <input
                required
                placeholder="Full Name"
                value={shippingAddress.fullName}
                onChange={(e) => setShippingAddress({ ...shippingAddress, fullName: e.target.value })}
                className="border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <input
                required
                type="email"
                placeholder="Email Address"
                value={shippingAddress.email}
                onChange={(e) => setShippingAddress({ ...shippingAddress, email: e.target.value })}
                className="border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <input
                required
                placeholder="Phone Number"
                value={shippingAddress.phone}
                onChange={(e) => setShippingAddress({ ...shippingAddress, phone: e.target.value })}
                className="border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <input
                required
                placeholder="Street Address"
                value={shippingAddress.street}
                onChange={(e) => setShippingAddress({ ...shippingAddress, street: e.target.value })}
                className="border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <input
                required
                placeholder="City"
                value={shippingAddress.city}
                onChange={(e) => setShippingAddress({ ...shippingAddress, city: e.target.value })}
                className="border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="State"
                  value={shippingAddress.state}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, state: e.target.value })}
                  className="border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
                />
                <input
                  required
                  placeholder="ZIP"
                  value={shippingAddress.postalCode}
                  onChange={(e) => setShippingAddress({ ...shippingAddress, postalCode: e.target.value })}
                  className="border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
                />
              </div>
            </div>
          </div>

          {/* Delivery Method */}
          <div className="bg-white p-6 rounded-2xl border border-hairline space-y-4">
            <h2 className="font-serif text-2xl font-semibold flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#2C4A3E]" /> 2. Delivery Method
            </h2>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              {[
                { id: 'standard', title: 'Standard Optical', sub: '5–7 business days', price: discounted >= 95 ? 'Free' : '$9' },
                { id: 'express', title: 'Express Priority Lab', sub: '2–3 business days', price: '$18' },
                { id: 'in_store', title: 'Boutique Pickup & Fit', sub: 'Free optician adjustment', price: 'Free' },
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setShippingMethod(m.id)}
                  className={`text-left p-3.5 rounded-xl border-2 transition ${
                    shippingMethod === m.id ? 'border-[#2C4A3E] bg-[#FAF8F5]' : 'border-hairline'
                  }`}
                >
                  <div className="flex justify-between font-semibold text-ink">
                    <span>{m.title}</span>
                    <span>{m.price}</span>
                  </div>
                  <p className="text-muted mt-1">{m.sub}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Payment */}
          <div className="bg-white p-6 rounded-2xl border border-hairline space-y-4">
            <h2 className="font-serif text-2xl font-semibold flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-[#2C4A3E]" /> 3. Payment Method
            </h2>
            <div className="grid sm:grid-cols-3 gap-3 text-xs">
              {[
                { id: 'card', label: 'Credit / Debit Card' },
                { id: 'hsa_fsa', label: 'HSA / FSA Benefits Card' },
                { id: 'cod', label: 'Pay on Delivery' },
              ].map((pm) => (
                <button
                  type="button"
                  key={pm.id}
                  onClick={() => setPaymentMethod(pm.id)}
                  className={`p-3.5 rounded-xl border-2 font-semibold transition ${
                    paymentMethod === pm.id ? 'border-[#2C4A3E] bg-[#FAF8F5]' : 'border-hairline'
                  }`}
                >
                  {pm.label}
                </button>
              ))}
            </div>

            {paymentMethod !== 'cod' && (
              <div className="grid sm:grid-cols-3 gap-3 text-xs pt-2">
                <input
                  required
                  placeholder="Card Number (Demo: 4242 •••• 4242)"
                  defaultValue="4242 4242 4242 4242"
                  className="sm:col-span-2 border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
                />
                <input
                  required
                  placeholder="MM / YY · CVC"
                  defaultValue="08/29 · 424"
                  className="border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="bg-white p-6 rounded-2xl border border-hairline space-y-4 sticky top-28">
            <h2 className="font-serif text-2xl font-semibold">Order Review ({items.length})</h2>
            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {items.map((item) => {
                const lineUnit =
                  item.unitPrice +
                  Number(item.lensConfig?.lensPackagePrice || 0) +
                  (item.lensConfig?.coatings || []).reduce((s, c) => s + Number(c.price || 0), 0);
                return (
                  <div key={item.lineId} className="flex justify-between text-xs border-b border-hairline/70 pb-2.5">
                    <div>
                      <p className="font-semibold text-ink">
                        {item.productName} × {item.quantity}
                      </p>
                      <p className="text-muted">
                        {item.variant.colorName} · {(item.lensConfig?.rxType || 'non_rx').replace('_', ' ')}
                      </p>
                    </div>
                    <span className="font-semibold">${(lineUnit * item.quantity).toFixed(2)}</span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2 text-sm pt-2">
              <div className="flex justify-between">
                <span className="text-muted">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#2C4A3E]">
                  <span>Promo ({coupon?.code})</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted">Shipping</span>
                <span>{shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Tax</span>
                <span>${taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-semibold text-base border-t border-hairline pt-3">
                <span>Total</span>
                <span className="font-serif text-2xl font-bold">${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#2C4A3E] text-white text-sm font-semibold hover:bg-[#21382f] transition disabled:opacity-60"
            >
              {submitting ? 'Processing Optical Order...' : `Place Order — $${total.toFixed(2)}`}
            </button>

            <p className="text-[11px] text-muted text-center flex items-center justify-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2C4A3E]" />
              256-bit encrypted · Demo checkout creates real MongoDB order
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
