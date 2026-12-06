import { Link } from 'react-router-dom';
import { Eye, ShieldCheck, Truck, RefreshCw } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-[#1A1917] text-[#FAF8F5] mt-20">
      {/* Optical Guarantees Strip */}
      <div className="border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#B47B44] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Optician Verified</p>
              <p className="text-xs text-stone-400">Every Rx checked by licensed opticians</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Truck className="w-5 h-5 text-[#B47B44] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Free Shipping & Returns</p>
              <p className="text-xs text-stone-400">30-day unconditional fit guarantee</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <RefreshCw className="w-5 h-5 text-[#B47B44] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">1-Year Scratch Warranty</p>
              <p className="text-xs text-stone-400">Free lens replacement if scratched</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Eye className="w-5 h-5 text-[#B47B44] shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">HSA / FSA Accepted</p>
              <p className="text-xs text-stone-400">Itemized optical receipts provided</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-2 md:grid-cols-4 gap-8 text-sm">
        <div className="col-span-2 md:col-span-1 space-y-3">
          <div className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-[#B47B44]" />
            <span className="font-serif text-xl font-bold">LUMEN OPTICS</span>
          </div>
          <p className="text-xs text-stone-400 leading-relaxed">
            Precision prescription eyewear crafted from bio-acetate and Japanese beta-titanium, fitted to your exact pupillary distance.
          </p>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-xs uppercase tracking-wider text-stone-400">Shop</h4>
          <ul className="space-y-2 text-stone-300 text-xs">
            <li><Link to="/shop?category=eyeglasses" className="hover:text-white">Prescription Eyeglasses</Link></li>
            <li><Link to="/shop?category=sunglasses" className="hover:text-white">Polarized Sunglasses</Link></li>
            <li><Link to="/shop?category=blue-light" className="hover:text-white">Blue-Light Glasses</Link></li>
            <li><Link to="/shop?category=contact-lenses" className="hover:text-white">Contact Lenses</Link></li>
            <li><Link to="/shop?category=accessories" className="hover:text-white">Cases & Care Kits</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-xs uppercase tracking-wider text-stone-400">Optical Services</h4>
          <ul className="space-y-2 text-stone-300 text-xs">
            <li><Link to="/home-try-on" className="hover:text-white">Free 5-Frame Home Try-On</Link></li>
            <li><Link to="/eye-exam" className="hover:text-white">Book an Eye Exam</Link></li>
            <li><Link to="/account" className="hover:text-white">Manage Prescriptions</Link></li>
            <li><Link to="/track-order" className="hover:text-white">Track Lab Order</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-semibold mb-3 text-xs uppercase tracking-wider text-stone-400">Demo Accounts</h4>
          <ul className="space-y-2 text-stone-400 text-xs">
            <li>Customer: <span className="text-stone-200">claire@lumenoptics.com</span></li>
            <li>Password: <span className="text-stone-200">Password123!</span></li>
            <li className="pt-1">Admin: <span className="text-stone-200">admin@lumenoptics.com</span></li>
            <li>Password: <span className="text-stone-200">Admin123!</span></li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-5 text-center text-xs text-stone-500">
        © {new Date().getFullYear()} Lumen Optics Inc. · Built with MERN Stack
      </div>
    </footer>
  );
}
