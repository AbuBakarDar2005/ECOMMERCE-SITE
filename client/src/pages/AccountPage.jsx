import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  FileText,
  Heart,
  MapPin,
  Calendar,
  LogOut,
  Plus,
  Trash2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { apiRequest } from '../api/client';
import { ProductCard } from '../components/common/ProductCard';

export function AccountPage() {
  const { user, logout, refreshUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [appointments, setAppointments] = useState([]);

  // New Prescription form
  const [rxForm, setRxForm] = useState({
    label: '',
    rxType: 'single_vision',
    odSph: '-1.50',
    odCyl: '-0.50',
    odAxis: '90',
    osSph: '-1.25',
    osCyl: '-0.25',
    osAxis: '85',
    pd: '62',
    doctorName: '',
  });

  // New Address form
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    city: '',
    state: '',
    postalCode: '',
  });

  useEffect(() => {
    apiRequest('/orders/my').then((r) => setOrders(r.orders || [])).catch(() => {});
    apiRequest('/appointments/my').then((r) => setAppointments(r.appointments || [])).catch(() => {});
  }, []);

  const handleAddRx = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/prescriptions', {
        method: 'POST',
        body: JSON.stringify({
          label: rxForm.label,
          rxType: rxForm.rxType,
          od: { sph: Number(rxForm.odSph), cyl: Number(rxForm.odCyl), axis: Number(rxForm.odAxis), add: 0 },
          os: { sph: Number(rxForm.osSph), cyl: Number(rxForm.osCyl), axis: Number(rxForm.osAxis), add: 0 },
          pd: Number(rxForm.pd),
          doctorName: rxForm.doctorName,
        }),
      });
      await refreshUser();
      setRxForm({ ...rxForm, label: '', doctorName: '' });
      addToast('Prescription saved to your profile');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteRx = async (rxId) => {
    try {
      await apiRequest(`/auth/prescriptions/${rxId}`, { method: 'DELETE' });
      await refreshUser();
      addToast('Prescription deleted', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleAddAddr = async (e) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/addresses', {
        method: 'POST',
        body: JSON.stringify({ ...addrForm, isDefault: (user?.addresses?.length || 0) === 0 }),
      });
      await refreshUser();
      setAddrForm({ ...addrForm, street: '', city: '', state: '', postalCode: '' });
      addToast('Address saved');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleDeleteAddr = async (id) => {
    try {
      await apiRequest(`/auth/addresses/${id}`, { method: 'DELETE' });
      await refreshUser();
      addToast('Address removed', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleCancelAppt = async (id) => {
    try {
      const res = await apiRequest(`/appointments/${id}/cancel`, { method: 'PUT' });
      setAppointments((prev) => prev.map((a) => (a._id === id ? res.appointment : a)));
      addToast('Appointment cancelled', 'info');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const tabs = [
    { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
    { id: 'prescriptions', label: `Prescriptions (${user?.prescriptions?.length || 0})`, icon: FileText },
    { id: 'wishlist', label: `Wishlist (${user?.wishlist?.length || 0})`, icon: Heart },
    { id: 'addresses', label: `Addresses (${user?.addresses?.length || 0})`, icon: MapPin },
    { id: 'appointments', label: `Eye Exams (${appointments.length})`, icon: Calendar },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-white p-6 rounded-3xl border border-hairline flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#2C4A3E] font-semibold">
            Optical Member Profile
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold">{user?.name}</h1>
          <p className="text-xs text-muted">{user?.email}</p>
        </div>
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-hairline text-xs font-semibold hover:bg-stonewarm"
        >
          <LogOut className="w-3.5 h-3.5" /> Sign Out
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition ${
                tab === t.id
                  ? 'bg-[#1A1917] text-white border-[#1A1917]'
                  : 'bg-white text-ink border-hairline hover:border-stone-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl border border-hairline text-center text-sm text-muted">
              No orders yet. <Link to="/shop" className="text-[#2C4A3E] font-semibold underline">Explore frames</Link>
            </div>
          ) : (
            orders.map((order) => (
              <div key={order._id} className="bg-white p-6 rounded-2xl border border-hairline space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-hairline">
                  <div>
                    <span className="font-serif text-2xl font-semibold">{order.orderNumber}</span>
                    <span className="ml-3 text-xs px-2.5 py-0.5 rounded-full bg-stonewarm capitalize font-medium">
                      {order.status.replace(/_/g, ' ')}
                    </span>
                    {order.rxVerificationStatus !== 'not_required' && (
                      <span className="ml-2 text-xs px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#2C4A3E] border border-emerald-200 capitalize font-medium">
                        Rx: {order.rxVerificationStatus.replace(/_/g, ' ')}
                      </span>
                    )}
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-base">${order.totalAmount.toFixed(2)}</span>
                    <Link
                      to={`/track-order?order=${order.orderNumber}`}
                      className="block text-xs text-[#2C4A3E] font-semibold hover:underline"
                    >
                      Track Lab Timeline →
                    </Link>
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-3 text-xs">
                  {order.items.map((item) => (
                    <div key={item._id} className="p-3 rounded-xl bg-[#FAF8F5] border border-hairline/70">
                      <p className="font-semibold text-ink">
                        {item.productName} ({item.variant.colorName}) × {item.quantity}
                      </p>
                      <p className="text-muted mt-0.5 capitalize">
                        {(item.lensConfig?.rxType || 'non_rx').replace('_', ' ')} · {item.lensConfig?.lensIndex}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Prescriptions Tab */}
      {tab === 'prescriptions' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-4">
            {user?.prescriptions?.length === 0 ? (
              <div className="bg-white p-8 rounded-2xl border border-hairline text-sm text-muted">
                No saved prescriptions yet.
              </div>
            ) : (
              user?.prescriptions?.map((rx) => (
                <div key={rx._id} className="bg-white p-5 rounded-2xl border border-hairline space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-serif text-xl font-semibold">{rx.label}</h3>
                      <p className="text-xs text-muted capitalize">
                        {rx.rxType.replace('_', ' ')} {rx.doctorName && `· ${rx.doctorName}`}
                      </p>
                    </div>
                    <button onClick={() => handleDeleteRx(rx._id)} className="text-muted hover:text-red-600">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs bg-[#FAF8F5] p-3 rounded-xl">
                    <div>
                      <span className="text-muted block">OD (Right)</span>
                      <strong>SPH {rx.od.sph} / CYL {rx.od.cyl} / Ax {rx.od.axis}</strong>
                    </div>
                    <div>
                      <span className="text-muted block">OS (Left)</span>
                      <strong>SPH {rx.os.sph} / CYL {rx.os.cyl} / Ax {rx.os.axis}</strong>
                    </div>
                    <div>
                      <span className="text-muted block">PD</span>
                      <strong>{rx.pd} mm</strong>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleAddRx} className="lg:col-span-5 bg-white p-6 rounded-2xl border border-hairline space-y-3 self-start">
            <h3 className="font-serif text-2xl font-semibold flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#2C4A3E]" /> Save New Prescription
            </h3>
            <input
              required
              placeholder="Label (e.g. 2026 Distance Rx)"
              value={rxForm.label}
              onChange={(e) => setRxForm({ ...rxForm, label: e.target.value })}
              className="w-full border border-hairline rounded-xl px-3 py-2 text-sm bg-[#FAF8F5]"
            />
            <div className="grid grid-cols-2 gap-2 text-xs">
              <select
                value={rxForm.rxType}
                onChange={(e) => setRxForm({ ...rxForm, rxType: e.target.value })}
                className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]"
              >
                <option value="single_vision">Single Vision</option>
                <option value="progressive">Progressive</option>
                <option value="reading">Reading</option>
              </select>
              <input
                type="number"
                placeholder="PD (mm)"
                value={rxForm.pd}
                onChange={(e) => setRxForm({ ...rxForm, pd: e.target.value })}
                className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]"
              />
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <input placeholder="OD SPH" value={rxForm.odSph} onChange={(e) => setRxForm({ ...rxForm, odSph: e.target.value })} className="border border-hairline rounded-lg px-2.5 py-2 bg-[#FAF8F5]" />
              <input placeholder="OD CYL" value={rxForm.odCyl} onChange={(e) => setRxForm({ ...rxForm, odCyl: e.target.value })} className="border border-hairline rounded-lg px-2.5 py-2 bg-[#FAF8F5]" />
              <input placeholder="OD Axis" value={rxForm.odAxis} onChange={(e) => setRxForm({ ...rxForm, odAxis: e.target.value })} className="border border-hairline rounded-lg px-2.5 py-2 bg-[#FAF8F5]" />
              <input placeholder="OS SPH" value={rxForm.osSph} onChange={(e) => setRxForm({ ...rxForm, osSph: e.target.value })} className="border border-hairline rounded-lg px-2.5 py-2 bg-[#FAF8F5]" />
              <input placeholder="OS CYL" value={rxForm.osCyl} onChange={(e) => setRxForm({ ...rxForm, osCyl: e.target.value })} className="border border-hairline rounded-lg px-2.5 py-2 bg-[#FAF8F5]" />
              <input placeholder="OS Axis" value={rxForm.osAxis} onChange={(e) => setRxForm({ ...rxForm, osAxis: e.target.value })} className="border border-hairline rounded-lg px-2.5 py-2 bg-[#FAF8F5]" />
            </div>
            <input
              placeholder="Optometrist Name (Optional)"
              value={rxForm.doctorName}
              onChange={(e) => setRxForm({ ...rxForm, doctorName: e.target.value })}
              className="w-full border border-hairline rounded-xl px-3 py-2 text-sm bg-[#FAF8F5]"
            />
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#2C4A3E] text-white text-xs font-semibold">
              Save Prescription
            </button>
          </form>
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === 'wishlist' && (
        <div>
          {!user?.wishlist?.length ? (
            <div className="bg-white p-10 rounded-2xl border border-hairline text-center text-sm text-muted">
              No saved frames in your wishlist yet.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {user.wishlist.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Addresses Tab */}
      {tab === 'addresses' && (
        <div className="grid lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {user?.addresses?.map((a) => (
              <div key={a._id} className="bg-white p-5 rounded-2xl border border-hairline flex justify-between items-start">
                <div className="text-sm">
                  <p className="font-semibold">
                    {a.label} {a.isDefault && <span className="text-[10px] bg-emerald-50 text-[#2C4A3E] px-2 py-0.5 rounded-full ml-1">Default</span>}
                  </p>
                  <p className="text-muted text-xs mt-1">
                    {a.fullName} · {a.phone}
                  </p>
                  <p className="text-muted text-xs">
                    {a.street}, {a.city}, {a.state} {a.postalCode}
                  </p>
                </div>
                <button onClick={() => handleDeleteAddr(a._id)} className="text-muted hover:text-red-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <form onSubmit={handleAddAddr} className="lg:col-span-5 bg-white p-6 rounded-2xl border border-hairline space-y-3 text-sm">
            <h3 className="font-serif text-2xl font-semibold">Add Shipping Address</h3>
            <input required placeholder="Label (Home, Office)" value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} className="w-full border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
            <input required placeholder="Full Name" value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} className="w-full border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
            <input required placeholder="Phone" value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} className="w-full border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
            <input required placeholder="Street Address" value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} className="w-full border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
            <div className="grid grid-cols-3 gap-2">
              <input required placeholder="City" value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
              <input required placeholder="State" value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
              <input required placeholder="ZIP" value={addrForm.postalCode} onChange={(e) => setAddrForm({ ...addrForm, postalCode: e.target.value })} className="border border-hairline rounded-xl px-3 py-2 bg-[#FAF8F5]" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#1A1917] text-white text-xs font-semibold">
              Save Address
            </button>
          </form>
        </div>
      )}

      {/* Appointments Tab */}
      {tab === 'appointments' && (
        <div className="space-y-3">
          {appointments.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl border border-hairline text-center text-sm text-muted">
              No eye exam appointments booked.{' '}
              <Link to="/eye-exam" className="text-[#2C4A3E] font-semibold underline">Book now</Link>
            </div>
          ) : (
            appointments.map((a) => (
              <div key={a._id} className="bg-white p-5 rounded-2xl border border-hairline flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-semibold text-sm">{a.storeLocation}</p>
                  <p className="text-xs text-muted mt-0.5">
                    {a.date} at {a.timeSlot} · {a.optometrist} ·{' '}
                    <span className="capitalize">{a.serviceType.replace(/_/g, ' ')}</span>
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs px-3 py-1 rounded-full bg-stonewarm capitalize font-semibold">
                    {a.status}
                  </span>
                  {a.status === 'confirmed' && (
                    <button
                      onClick={() => handleCancelAppt(a._id)}
                      className="text-xs text-red-600 hover:underline font-medium"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
