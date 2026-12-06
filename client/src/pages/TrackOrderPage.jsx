import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, CheckCircle2, PackageCheck, Microscope, Truck } from 'lucide-react';
import { apiRequest } from '../api/client';

const LAB_STAGES = [
  { key: 'placed', label: 'Order Placed', icon: PackageCheck },
  { key: 'rx_verified', label: 'Rx Verified', icon: CheckCircle2 },
  { key: 'lab_grinding', label: 'Lab Lens Edging', icon: Microscope },
  { key: 'quality_check', label: 'Optical QC', icon: CheckCircle2 },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initial = searchParams.get('order') || 'LUM-2026-10042';
  const [query, setQuery] = useState(initial);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const fetchOrder = async (orderNum) => {
    if (!orderNum) return;
    setError('');
    try {
      const res = await apiRequest(`/orders/track/${encodeURIComponent(orderNum.trim())}`);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError(err.message);
    }
  };

  useEffect(() => {
    if (initial) fetchOrder(initial);
  }, [initial]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setSearchParams({ order: query.trim() });
    fetchOrder(query);
  };

  const activeIndex = order ? LAB_STAGES.findIndex((s) => s.key === order.status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="font-serif text-4xl font-semibold">Track Your Optical Lab Order</h1>
        <p className="text-sm text-muted">
          Enter your Lumen order number (e.g., <span className="font-semibold text-ink">LUM-2026-10042</span>) to check Rx verification and lens crafting progress.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="max-w-lg mx-auto flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="LUM-2026-XXXXX"
            className="w-full pl-10 pr-4 py-3 rounded-full border border-hairline bg-white text-sm"
          />
        </div>
        <button type="submit" className="px-6 py-3 rounded-full bg-[#1A1917] text-white text-sm font-semibold">
          Track
        </button>
      </form>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-800 text-sm p-4 rounded-2xl text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap justify-between gap-4 border-b border-hairline pb-4">
            <div>
              <p className="text-xs text-muted">Order Number</p>
              <h2 className="font-serif text-3xl font-semibold">{order.orderNumber}</h2>
            </div>
            <div className="text-right text-xs space-y-1">
              <p>Tracking: <strong className="text-ink">{order.trackingNumber || 'Pending carrier pickup'}</strong></p>
              <p>Rx Status: <strong className="text-[#2C4A3E] capitalize">{order.rxVerificationStatus.replace(/_/g, ' ')}</strong></p>
            </div>
          </div>

          {/* Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
            {LAB_STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const completed = idx <= activeIndex;
              return (
                <div
                  key={stage.key}
                  className={`p-3 rounded-xl border text-center space-y-1.5 ${
                    completed
                      ? 'bg-emerald-50/70 border-[#2C4A3E] text-[#2C4A3E]'
                      : 'bg-[#FAF8F5] border-hairline text-muted'
                  }`}
                >
                  <Icon className="w-5 h-5 mx-auto" />
                  <p className="text-[11px] font-semibold leading-tight">{stage.label}</p>
                </div>
              );
            })}
          </div>

          {/* Timeline */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-muted">Lab Activity Log</h3>
            <div className="space-y-2.5">
              {order.timeline?.slice().reverse().map((ev, i) => (
                <div key={i} className="flex items-start gap-3 text-xs p-3 rounded-xl bg-[#FAF8F5]">
                  <span className="w-2 h-2 rounded-full bg-[#2C4A3E] mt-1.5 shrink-0" />
                  <div>
                    <p className="font-semibold capitalize text-ink">{ev.status.replace(/_/g, ' ')}</p>
                    <p className="text-muted">{ev.note}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
