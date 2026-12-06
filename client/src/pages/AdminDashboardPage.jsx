import { useEffect, useState } from 'react';
import {
  BarChart3,
  Package,
  Glasses,
  Calendar,
  Tag,
  Plus,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useToast } from '../context/ToastContext';

export function AdminDashboardPage() {
  const { addToast } = useToast();
  const [tab, setTab] = useState('overview');
  const [statsData, setStatsData] = useState(null);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [coupons, setCoupons] = useState([]);

  // New Product form
  const [newProd, setNewProd] = useState({
    name: '',
    category: 'eyeglasses',
    frameShape: 'round',
    material: 'acetate',
    frameWidth: 'medium',
    basePrice: '150',
    colorName: 'Matte Espresso',
    colorHex: '#3e2723',
    sku: '',
    stock: '25',
    description: '',
  });

  // New Coupon form
  const [newCoupon, setNewCoupon] = useState({
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '15',
    minOrderAmount: '100',
  });

  const loadAll = async () => {
    try {
      const [s, o, p, a, c] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/orders'),
        apiRequest('/products?limit=50'),
        apiRequest('/appointments'),
        apiRequest('/coupons'),
      ]);
      setStatsData(s);
      setOrders(o.orders || []);
      setProducts(p.products || []);
      setAppointments(a.appointments || []);
      setCoupons(c.coupons || []);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleOrderUpdate = async (orderId, updates) => {
    try {
      const res = await apiRequest(`/orders/${orderId}/status`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
      addToast('Order & lab status updated');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCreateProduct = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/products', {
        method: 'POST',
        body: JSON.stringify({
          name: newProd.name,
          category: newProd.category,
          frameShape: newProd.frameShape,
          material: newProd.material,
          frameWidth: newProd.frameWidth,
          basePrice: Number(newProd.basePrice),
          description: newProd.description || 'Crafted optical frame with prescription support.',
          variants: [
            {
              colorName: newProd.colorName,
              colorHex: newProd.colorHex,
              sku: newProd.sku || `LUM-${Date.now().toString().slice(-5)}`,
              stock: Number(newProd.stock),
            },
          ],
        }),
      });
      addToast('New optical frame added to catalog');
      setNewProd({ ...newProd, name: '', sku: '', description: '' });
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await apiRequest(`/products/${id}`, { method: 'DELETE' });
      addToast('Product removed', 'info');
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/coupons', {
        method: 'POST',
        body: JSON.stringify({
          ...newCoupon,
          discountValue: Number(newCoupon.discountValue),
          minOrderAmount: Number(newCoupon.minOrderAmount),
        }),
      });
      addToast('Promo coupon created');
      setNewCoupon({ code: '', description: '', discountType: 'percentage', discountValue: '15', minOrderAmount: '100' });
      loadAll();
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteCoupon = async (id) => {
    try {
      await apiRequest(`/coupons/${id}`, { method: 'DELETE' });
      loadAll();
      addToast('Coupon deleted', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleApptStatus = async (id, status) => {
    try {
      await apiRequest(`/appointments/${id}/status`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      loadAll();
      addToast(`Appointment marked ${status}`);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const stats = statsData?.stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#2C4A3E] font-semibold">
            Optician & Store Management
          </p>
          <h1 className="font-serif text-4xl font-semibold">Lumen Admin Console</h1>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'overview', label: 'Analytics', icon: BarChart3 },
          { id: 'orders', label: `Orders & Rx (${orders.length})`, icon: Package },
          { id: 'products', label: `Catalog (${products.length})`, icon: Glasses },
          { id: 'appointments', label: `Eye Exams (${appointments.length})`, icon: Calendar },
          { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Tag },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border ${
                tab === t.id
                  ? 'bg-[#1A1917] text-white border-[#1A1917]'
                  : 'bg-white text-ink border-hairline'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Overview */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            {[
              { label: 'Total Revenue', val: `$${(stats.totalRevenue || 0).toFixed(2)}` },
              { label: 'Total Orders', val: stats.totalOrders || 0 },
              { label: 'Pending Rx Reviews', val: stats.pendingRxCount || 0 },
              { label: 'Active Products', val: stats.totalProducts || 0 },
              { label: 'Upcoming Exams', val: stats.upcomingAppointments || 0 },
            ].map((kpi) => (
              <div key={kpi.label} className="bg-white p-5 rounded-2xl border border-hairline">
                <p className="text-xs text-muted">{kpi.label}</p>
                <p className="font-serif text-3xl font-bold text-ink mt-1">{kpi.val}</p>
              </div>
            ))}
          </div>

          {statsData?.lowStockItems?.length > 0 && (
            <div className="bg-amber-50 border border-amber-200 p-5 rounded-2xl space-y-2">
              <p className="text-xs font-semibold text-amber-950 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Low Stock Inventory Alerts (≤ 10 units)
              </p>
              <div className="flex flex-wrap gap-2 text-xs">
                {statsData.lowStockItems.map((item) => (
                  <span key={item.sku} className="px-3 py-1 rounded-full bg-white border border-amber-300">
                    {item.productName} ({item.colorName}) — <strong>{item.stock} left</strong>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Orders & Rx Verification */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white p-5 rounded-2xl border border-hairline space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-2xl font-semibold">{order.orderNumber}</h3>
                  <p className="text-xs text-muted">
                    {order.shippingAddress?.fullName} ({order.shippingAddress?.email}) ·{' '}
                    <strong>${order.totalAmount.toFixed(2)}</strong> · {order.orderType.replace(/_/g, ' ')}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <select
                    value={order.rxVerificationStatus}
                    onChange={(e) =>
                      handleOrderUpdate(order._id, {
                        rxVerificationStatus: e.target.value,
                        note: `Optician updated Rx status to ${e.target.value}`,
                      })
                    }
                    className="border border-hairline rounded-lg px-2.5 py-1.5 bg-[#FAF8F5] font-medium"
                  >
                    <option value="not_required">Rx: Not Required</option>
                    <option value="pending_review">Rx: Pending Review</option>
                    <option value="approved">Rx: Approved</option>
                    <option value="needs_clarification">Rx: Needs Clarification</option>
                  </select>

                  <select
                    value={order.status}
                    onChange={(e) => handleOrderUpdate(order._id, { status: e.target.value })}
                    className="border border-hairline rounded-lg px-2.5 py-1.5 bg-[#FAF8F5] font-medium"
                  >
                    <option value="placed">Placed</option>
                    <option value="rx_verified">Rx Verified</option>
                    <option value="lab_grinding">Lab Grinding</option>
                    <option value="quality_check">Quality Check</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 text-xs">
                {order.items.map((it) => (
                  <div key={it._id} className="p-3 rounded-xl bg-[#FAF8F5] border border-hairline/70 space-y-1">
                    <p className="font-semibold">
                      {it.productName} ({it.variant.colorName}) × {it.quantity}
                    </p>
                    <p className="text-muted">
                      {it.lensConfig?.rxType?.replace(/_/g, ' ')} · {it.lensConfig?.lensIndex}
                    </p>
                    {it.lensConfig?.prescriptionSnapshot?.od && (
                      <p className="text-[#2C4A3E] font-medium">
                        OD: {it.lensConfig.prescriptionSnapshot.od.sph}/{it.lensConfig.prescriptionSnapshot.od.cyl} ·
                        OS: {it.lensConfig.prescriptionSnapshot.os?.sph}/{it.lensConfig.prescriptionSnapshot.os?.cyl} ·
                        PD: {it.lensConfig.prescriptionSnapshot.pd}mm
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Catalog Management */}
      {tab === 'products' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {products.map((p) => (
              <div key={p._id} className="bg-white p-4 rounded-2xl border border-hairline flex items-center justify-between gap-4">
                <div>
                  <p className="font-serif text-xl font-semibold">{p.name}</p>
                  <p className="text-xs text-muted capitalize">
                    {p.category} · {p.frameShape} · ${p.basePrice} ·{' '}
                    {p.variants.reduce((s, v) => s + v.stock, 0)} total stock
                  </p>
                </div>
                <button onClick={() => handleDeleteProduct(p._id)} className="text-muted hover:text-red-600 p-2">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateProduct} className="lg:col-span-5 bg-white p-6 rounded-2xl border border-hairline space-y-3 text-sm self-start">
            <h3 className="font-serif text-2xl font-semibold flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#2C4A3E]" /> Add New Eyewear
            </h3>
            <input required placeholder="Frame Name" value={newProd.name} onChange={(e) => setNewProd({ ...newProd, name: e.target.value })} className="w-full border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <select value={newProd.category} onChange={(e) => setNewProd({ ...newProd, category: e.target.value })} className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]">
                <option value="eyeglasses">Eyeglasses</option>
                <option value="sunglasses">Sunglasses</option>
                <option value="blue-light">Blue-Light</option>
                <option value="reading">Reading</option>
              </select>
              <select value={newProd.frameShape} onChange={(e) => setNewProd({ ...newProd, frameShape: e.target.value })} className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]">
                <option value="round">Round</option>
                <option value="rectangle">Rectangle</option>
                <option value="cat-eye">Cat-Eye</option>
                <option value="aviator">Aviator</option>
                <option value="wayfarer">Wayfarer</option>
                <option value="geometric">Geometric</option>
              </select>
              <input required type="number" placeholder="Price ($)" value={newProd.basePrice} onChange={(e) => setNewProd({ ...newProd, basePrice: e.target.value })} className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
              <input required type="number" placeholder="Initial Stock" value={newProd.stock} onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })} className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
              <input required placeholder="Color Name" value={newProd.colorName} onChange={(e) => setNewProd({ ...newProd, colorName: e.target.value })} className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
              <input type="color" value={newProd.colorHex} onChange={(e) => setNewProd({ ...newProd, colorHex: e.target.value })} className="h-9 w-full border border-hairline rounded-xl px-1 bg-[#FAF8F5]" />
            </div>
            <textarea rows={2} placeholder="Description" value={newProd.description} onChange={(e) => setNewProd({ ...newProd, description: e.target.value })} className="w-full border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#2C4A3E] text-white text-xs font-semibold">
              Publish Frame
            </button>
          </form>
        </div>
      )}

      {/* Appointments */}
      {tab === 'appointments' && (
        <div className="space-y-3">
          {appointments.map((a) => (
            <div key={a._id} className="bg-white p-4 rounded-2xl border border-hairline flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-sm">{a.patientName} · {a.patientEmail}</p>
                <p className="text-xs text-muted">
                  {a.storeLocation} · {a.date} {a.timeSlot} · {a.optometrist}
                </p>
              </div>
              <select
                value={a.status}
                onChange={(e) => handleApptStatus(a._id, e.target.value)}
                className="border border-hairline rounded-lg px-3 py-1.5 text-xs bg-[#FAF8F5] font-semibold"
              >
                <option value="confirmed">Confirmed</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          ))}
        </div>
      )}

      {/* Coupons */}
      {tab === 'coupons' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {coupons.map((c) => (
              <div key={c._id} className="bg-white p-4 rounded-2xl border border-hairline flex items-center justify-between">
                <div>
                  <p className="font-semibold text-sm">{c.code}</p>
                  <p className="text-xs text-muted">
                    {c.description} · Min ${c.minOrderAmount} · Used {c.usageCount}×
                  </p>
                </div>
                <button onClick={() => handleDeleteCoupon(c._id)} className="text-muted hover:text-red-600 p-2">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleCreateCoupon} className="lg:col-span-5 bg-white p-6 rounded-2xl border border-hairline space-y-3 text-sm self-start">
            <h3 className="font-serif text-2xl font-semibold">Create Promo Code</h3>
            <input required placeholder="Code (e.g. SUMMER20)" value={newCoupon.code} onChange={(e) => setNewCoupon({ ...newCoupon, code: e.target.value })} className="w-full border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5] uppercase" />
            <input required placeholder="Description" value={newCoupon.description} onChange={(e) => setNewCoupon({ ...newCoupon, description: e.target.value })} className="w-full border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
            <div className="grid grid-cols-3 gap-2 text-xs">
              <select value={newCoupon.discountType} onChange={(e) => setNewCoupon({ ...newCoupon, discountType: e.target.value })} className="border border-hairline rounded-xl px-2 py-2 bg-[#FAF8F5]">
                <option value="percentage">% Off</option>
                <option value="fixed">$ Fixed</option>
              </select>
              <input required type="number" placeholder="Value" value={newCoupon.discountValue} onChange={(e) => setNewCoupon({ ...newCoupon, discountValue: e.target.value })} className="border border-hairline rounded-xl px-2 py-2 bg-[#FAF8F5]" />
              <input required type="number" placeholder="Min $" value={newCoupon.minOrderAmount} onChange={(e) => setNewCoupon({ ...newCoupon, minOrderAmount: e.target.value })} className="border border-hairline rounded-xl px-2 py-2 bg-[#FAF8F5]" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#1A1917] text-white text-xs font-semibold">
              Create Coupon
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
