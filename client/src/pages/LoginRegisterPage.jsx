import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Eye } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginRegisterPage() {
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/account';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const u = await login(email, password);
        addToast(`Welcome back, ${u.name}`);
        navigate(u.role === 'admin' ? '/admin' : from);
      } else {
        const u = await register({ name, email, password, phone });
        addToast(`Account created for ${u.name}`);
        navigate(from);
      }
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemo = async (demoEmail, demoPassword) => {
    setSubmitting(true);
    try {
      const u = await login(demoEmail, demoPassword);
      addToast(`Signed in as ${u.name}`);
      navigate(u.role === 'admin' ? '/admin' : from);
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-hairline p-8 shadow-sm space-y-6">
        <div className="text-center space-y-2">
          <div className="w-11 h-11 rounded-full bg-[#2C4A3E] text-white flex items-center justify-center mx-auto">
            <Eye className="w-5 h-5" />
          </div>
          <h1 className="font-serif text-3xl font-semibold">
            {mode === 'login' ? 'Sign In to Lumen Optics' : 'Create Optical Profile'}
          </h1>
          <p className="text-xs text-muted">
            Save prescriptions, track lab orders, and manage eye exam appointments.
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-full bg-stonewarm text-xs font-semibold">
          <button
            onClick={() => setMode('login')}
            className={`py-2 rounded-full transition ${mode === 'login' ? 'bg-white shadow-sm text-ink' : 'text-muted'}`}
          >
            Sign In
          </button>
          <button
            onClick={() => setMode('register')}
            className={`py-2 rounded-full transition ${mode === 'register' ? 'bg-white shadow-sm text-ink' : 'text-muted'}`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5 text-sm">
          {mode === 'register' && (
            <>
              <input
                required
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
              <input
                placeholder="Phone Number (Optional)"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
              />
            </>
          )}
          <input
            required
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
          />
          <input
            required
            type="password"
            placeholder="Password (min 6 chars)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-hairline rounded-xl px-3.5 py-2.5 bg-[#FAF8F5]"
          />
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-[#1A1917] text-white font-semibold hover:bg-[#2C4A3E] transition"
          >
            {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* One-Click Demo Logins */}
        <div className="pt-4 border-t border-hairline space-y-2">
          <p className="text-[11px] uppercase tracking-wider text-muted text-center font-semibold">
            Instant Demo Accounts
          </p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => quickDemo('claire@lumenoptics.com', 'Password123!')}
              className="py-2 px-3 rounded-xl border border-hairline bg-[#FAF8F5] text-xs font-semibold hover:border-[#2C4A3E]"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => quickDemo('admin@lumenoptics.com', 'Admin123!')}
              className="py-2 px-3 rounded-xl border border-amber-300 bg-amber-50 text-xs font-semibold text-amber-950 hover:bg-amber-100"
            >
              Demo Optician Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
