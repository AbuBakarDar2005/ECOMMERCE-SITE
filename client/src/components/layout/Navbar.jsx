import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  User,
  Home,
  Menu,
  X,
  Eye,
  Shield,
  Calendar,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

export function Navbar() {
  const { user } = useAuth();
  const { totalCount, setDrawerOpen, tryOnKit } = useCart();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    navigate(`/shop?search=${encodeURIComponent(query.trim())}`);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const navLinks = [
    { label: 'Eyeglasses', to: '/shop?category=eyeglasses' },
    { label: 'Sunglasses', to: '/shop?category=sunglasses' },
    { label: 'Blue-Light', to: '/shop?category=blue-light' },
    { label: 'Contacts', to: '/shop?category=contact-lenses' },
    { label: 'Home Try-On', to: '/home-try-on' },
    { label: 'Eye Exam', to: '/eye-exam' },
  ];

  return (
    <header className="sticky top-0 z-40 bg-[#FAF8F5]/95 backdrop-blur-md border-b border-hairline">
      {/* Top Announcement Bar */}
      <div className="bg-[#2C4A3E] text-[#FAF8F5] text-xs py-2 px-4 text-center tracking-wide">
        Free shipping over $95 · HSA/FSA Eligible · Use code{' '}
        <span className="font-semibold underline underline-offset-2">VISION15</span> for 15% off $150+
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 -ml-2 text-ink"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>

        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-8 h-8 rounded-full bg-[#1A1917] text-[#FAF8F5] flex items-center justify-center">
            <Eye className="w-4 h-4" />
          </div>
          <span className="font-serif text-2xl font-bold tracking-tight text-ink">
            LUMEN <span className="font-normal text-[#2C4A3E]">OPTICS</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-ink">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="hover:text-[#2C4A3E] transition-colors whitespace-nowrap"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            onClick={() => setSearchOpen(!searchOpen)}
            className="p-2 rounded-full hover:bg-stonewarm text-ink transition"
            aria-label="Search eyewear"
          >
            <Search className="w-4 h-4" />
          </button>

          <Link
            to="/home-try-on"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-stonewarm hover:bg-[#e7dfd3] text-ink transition"
            title="Free 5-Frame Home Try-On Kit"
          >
            <Home className="w-3.5 h-3.5 text-[#2C4A3E]" />
            <span>Try-On ({tryOnKit.length}/5)</span>
          </Link>

          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-950 border border-amber-300"
            >
              <Shield className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}

          <Link
            to={user ? '/account' : '/login'}
            className="p-2 rounded-full hover:bg-stonewarm text-ink transition flex items-center gap-1.5"
            title={user ? user.name : 'Sign In'}
          >
            <User className="w-4 h-4" />
            {user && (
              <span className="hidden md:inline text-xs font-medium max-w-[90px] truncate">
                {user.name.split(' ')[0]}
              </span>
            )}
          </Link>

          <button
            onClick={() => setDrawerOpen(true)}
            className="relative p-2 rounded-full bg-[#1A1917] text-white hover:bg-[#2C4A3E] transition"
            aria-label="Open Cart"
          >
            <ShoppingBag className="w-4 h-4" />
            {totalCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#B47B44] text-white text-[10px] font-bold flex items-center justify-center">
                {totalCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="border-t border-hairline bg-white px-4 py-3">
          <form onSubmit={handleSearch} className="max-w-2xl mx-auto flex gap-2">
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by frame name, shape (aviator, cat-eye), material (titanium)..."
              className="flex-1 px-4 py-2 rounded-full border border-hairline bg-[#FAF8F5] text-sm focus:outline-none focus:border-[#2C4A3E]"
            />
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#1A1917] text-white text-sm font-medium hover:bg-[#2C4A3E]"
            >
              Search
            </button>
          </form>
        </div>
      )}

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-hairline bg-white px-5 py-4 space-y-3">
          {navLinks.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className="block py-1.5 text-sm font-medium text-ink hover:text-[#2C4A3E]"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-hairline flex flex-wrap gap-2">
            <Link
              to="/eye-exam"
              onClick={() => setMobileOpen(false)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-stonewarm"
            >
              <Calendar className="w-3.5 h-3.5" /> Book Eye Exam
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-amber-100 text-amber-950"
              >
                <Shield className="w-3.5 h-3.5" /> Admin Dashboard
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
