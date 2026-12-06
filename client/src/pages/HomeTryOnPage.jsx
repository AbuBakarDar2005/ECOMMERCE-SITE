import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, Trash2, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { FrameDiagramSVG } from '../components/common/FrameDiagramSVG';
import { apiRequest } from '../api/client';

export function HomeTryOnPage() {
  const { tryOnKit, toggleTryOnFrame, clearTryOnKit } = useCart();
  const { user } = useAuth();
  const { addToast } = useToast();

  const [form, setForm] = useState({
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    street: user?.addresses?.[0]?.street || '',
    city: user?.addresses?.[0]?.city || '',
    state: user?.addresses?.[0]?.state || '',
    postalCode: user?.addresses?.[0]?.postalCode || '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleOrderKit = async (e) => {
    e.preventDefault();
    if (tryOnKit.length === 0) return;
    setSubmitting(true);
    try {
      const res = await apiRequest('/orders', {
        method: 'POST',
        body: JSON.stringify({
          orderType: 'home_try_on',
          shippingMethod: 'home_try_on',
          paymentMethod: 'free_trial',
          shippingAddress: { ...form, country: 'United States' },
          items: tryOnKit.map((p) => ({
            productId: p._id,
            sku: p.variants?.[0]?.sku,
            quantity: 1,
            lensConfig: { rxType: 'home_try_on', rxSource: 'none', lensIndex: 'Demo Non-Rx' },
          })),
        }),
      });
      setConfirmedOrder(res.order);
      clearTryOnKit();
      addToast('Free 5-Day Home Try-On Kit ordered!');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center bg-white my-12 rounded-3xl border border-hairline space-y-4">
        <CheckCircle2 className="w-12 h-12 text-[#2C4A3E] mx-auto" />
        <h1 className="font-serif text-4xl font-semibold">Home Try-On Box Reserved!</h1>
        <p className="text-sm text-muted">
          Kit Order <strong>{confirmedOrder.orderNumber}</strong> will ship free with a prepaid return label. You have 5 full days to test your frames.
        </p>
        <Link to="/shop" className="inline-block px-6 py-3 rounded-full bg-[#1A1917] text-white text-sm font-semibold">
          Continue Browsing
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="bg-[#2C4A3E] text-white rounded-3xl p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-emerald-200 font-semibold">
            <Sparkles className="w-3.5 h-3.5" /> Zero Risk · Free Shipping Both Ways
          </span>
          <h1 className="font-serif text-4xl font-semibold">Free 5-Frame Home Try-On</h1>
          <p className="text-sm text-emerald-100/85">
            Select up to 5 eyewear frames to try at home for 5 days ($0.00). Keep the box clean and drop it back in the mail using our prepaid label.
          </p>
        </div>
        <div className="bg-white/10 px-5 py-3 rounded-2xl border border-white/20 text-center">
          <span className="font-serif text-3xl font-bold">{tryOnKit.length} / 5</span>
          <span className="block text-xs text-emerald-100">Frames Selected</span>
        </div>
      </div>

      {tryOnKit.length === 0 ? (
        <div className="bg-white rounded-3xl border border-hairline p-12 text-center space-y-4">
          <Home className="w-10 h-10 text-[#2C4A3E] mx-auto" />
          <h2 className="font-serif text-2xl font-semibold">Your Try-On Box Is Empty</h2>
          <p className="text-sm text-muted max-w-md mx-auto">
            Browse our eyeglasses and sunglasses and click &ldquo;Home Try-On&rdquo; on up to 5 frames.
          </p>
          <Link
            to="/shop?homeTryOnEligible=true"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1A1917] text-white text-sm font-semibold"
          >
            Pick Frames to Try <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 grid sm:grid-cols-2 gap-4 self-start">
            {tryOnKit.map((p) => (
              <div key={p._id} className="bg-white p-4 rounded-2xl border border-hairline space-y-3">
                <div className="bg-[#F4EFE6] rounded-xl p-4">
                  <FrameDiagramSVG
                    frameShape={p.frameShape}
                    category={p.category}
                    colorHex={p.variants?.[0]?.colorHex}
                    lensTintHex={p.variants?.[0]?.lensTintHex}
                    lensOpacity={p.variants?.[0]?.lensOpacity}
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-serif text-xl font-semibold">{p.name}</p>
                    <p className="text-xs text-muted capitalize">{p.frameShape} · {p.frameWidth} fit</p>
                  </div>
                  <button
                    onClick={() => toggleTryOnFrame(p)}
                    className="p-2 text-muted hover:text-red-600"
                    title="Remove from kit"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <form onSubmit={handleOrderKit} className="lg:col-span-5 bg-white p-6 rounded-2xl border border-hairline space-y-4 self-start">
            <h2 className="font-serif text-2xl font-semibold">Ship Your Free Kit ($0.00)</h2>
            <div className="space-y-3 text-sm">
              <input
                required
                placeholder="Full Name"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <input
                required
                type="email"
                placeholder="Email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <input
                required
                placeholder="Phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <input
                required
                placeholder="Street Address"
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
                className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  placeholder="City"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="border border-hairline rounded-xl px-3 py-2.5 bg-[#FAF8F5]"
                />
                <input
                  required
                  placeholder="State"
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="border border-hairline rounded-xl px-3 py-2.5 bg-[#FAF8F5]"
                />
                <input
                  required
                  placeholder="ZIP"
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                  className="border border-hairline rounded-xl px-3 py-2.5 bg-[#FAF8F5]"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-full bg-[#2C4A3E] text-white text-sm font-semibold hover:bg-[#21382f] transition"
            >
              {submitting ? 'Reserving Kit...' : 'Order Free 5-Day Try-On ($0)'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
