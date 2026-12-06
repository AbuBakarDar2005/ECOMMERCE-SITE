import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Eye, Home, Calendar, ShieldCheck, Glasses } from 'lucide-react';
import { apiRequest } from '../api/client';
import { ProductCard } from '../components/common/ProductCard';
import { FrameDiagramSVG } from '../components/common/FrameDiagramSVG';
import { VirtualTryOnModal } from '../components/optical/VirtualTryOnModal';

const FACE_SHAPES = [
  { id: 'round', name: 'Round Face', tip: 'Angular rectangles & cat-eyes add crisp definition' },
  { id: 'square', name: 'Square Face', tip: 'Round & oval silhouettes soften strong jawlines' },
  { id: 'oval', name: 'Oval Face', tip: 'Balanced proportions suit almost every frame shape' },
  { id: 'heart', name: 'Heart Face', tip: 'Aviators & lightweight wires balance wider brows' },
  { id: 'diamond', name: 'Diamond Face', tip: 'Cat-eyes & wayfarers highlight high cheekbones' },
];

export function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [tryOnTarget, setTryOnTarget] = useState(null);

  useEffect(() => {
    apiRequest('/products?limit=8&sort=featured')
      .then((res) => setFeatured(res.products || []))
      .catch(() => {});
  }, []);

  return (
    <div>
      {/* Editorial Hero */}
      <section className="relative overflow-hidden border-b border-hairline bg-gradient-to-br from-[#FAF8F5] via-[#F2EDE4] to-[#E8E0D2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-hairline text-xs font-semibold tracking-wide text-[#2C4A3E]">
              <Sparkles className="w-3.5 h-3.5" /> Optical Atelier · Single Vision, Progressive & Sun
            </span>

            <h1 className="font-serif text-5xl sm:text-6xl font-semibold leading-[1.06] text-ink">
              Precision optics, <br />
              <span className="italic font-normal text-[#2C4A3E]">sculpted to your face.</span>
            </h1>

            <p className="text-base sm:text-lg text-muted max-w-xl leading-relaxed">
              Hand-finished Italian bio-acetate and 13g Japanese beta-titanium frames paired with custom high-index prescription lenses. Try 5 frames free at home or preview instantly with Virtual Try-On.
            </p>

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#1A1917] text-white text-sm font-semibold hover:bg-[#2C4A3E] transition"
              >
                Shop Eyewear <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/home-try-on"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-full bg-white border border-ink text-ink text-sm font-semibold hover:bg-stonewarm transition"
              >
                <Home className="w-4 h-4 text-[#2C4A3E]" /> Free 5-Frame Home Try-On
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-6 border-t border-hairline/90 max-w-md text-xs">
              <div>
                <p className="font-serif text-2xl font-bold text-ink">$95+</p>
                <p className="text-muted">Rx Lenses Included</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-ink">5 Days</p>
                <p className="text-muted">Free Home Trial</p>
              </div>
              <div>
                <p className="font-serif text-2xl font-bold text-ink">100%</p>
                <p className="text-muted">HSA / FSA Eligible</p>
              </div>
            </div>
          </div>

          {/* Hero Showcase Grid */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <Link
              to="/shop?category=eyeglasses"
              className="bg-white/90 p-5 rounded-2xl border border-hairline shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <span className="text-[11px] uppercase tracking-wider font-semibold text-[#2C4A3E]">
                Optical Icons
              </span>
              <div className="my-3">
                <FrameDiagramSVG
                  frameShape="round"
                  colorHex="#6b3e26"
                  secondaryHex="#c68b59"
                  lensTintHex="#eef6f9"
                  lensOpacity={0.2}
                />
              </div>
              <div>
                <p className="font-serif text-xl font-semibold">Solis Acetate</p>
                <p className="text-xs text-muted">From $145 incl. Rx</p>
              </div>
            </Link>

            <Link
              to="/shop?category=sunglasses"
              className="bg-white/90 p-5 rounded-2xl border border-hairline shadow-sm hover:shadow-md transition flex flex-col justify-between translate-y-4"
            >
              <span className="text-[11px] uppercase tracking-wider font-semibold text-[#B47B44]">
                Polarized Sun
              </span>
              <div className="my-3">
                <FrameDiagramSVG
                  frameShape="aviator"
                  colorHex="#b89446"
                  secondaryHex="#5c4028"
                  lensTintHex="#2f4f3e"
                  lensOpacity={0.72}
                />
              </div>
              <div>
                <p className="font-serif text-xl font-semibold">Riviera Aviator</p>
                <p className="text-xs text-muted">HD Polarized · $175</p>
              </div>
            </Link>

            <Link
              to="/shop?category=blue-light"
              className="bg-white/90 p-5 rounded-2xl border border-hairline shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <span className="text-[11px] uppercase tracking-wider font-semibold text-sky-700">
                Digital Screen Shield
              </span>
              <div className="my-3">
                <FrameDiagramSVG
                  frameShape="rectangle"
                  colorHex="#1f2428"
                  secondaryHex="#4b5563"
                  lensTintHex="#dceeff"
                  lensOpacity={0.28}
                />
              </div>
              <div>
                <p className="font-serif text-xl font-semibold">Cipher Blue-Light</p>
                <p className="text-xs text-muted">42% HEV Filter · $110</p>
              </div>
            </Link>

            <Link
              to="/shop?category=contact-lenses"
              className="bg-white/90 p-5 rounded-2xl border border-hairline shadow-sm hover:shadow-md transition flex flex-col justify-between translate-y-4"
            >
              <span className="text-[11px] uppercase tracking-wider font-semibold text-[#2C4A3E]">
                Daily Hydrogel
              </span>
              <div className="my-3">
                <FrameDiagramSVG
                  category="contact-lenses"
                  colorHex="#38bdf8"
                />
              </div>
              <div>
                <p className="font-serif text-xl font-semibold">AquaSphere 30-Pack</p>
                <p className="text-xs text-muted">High Dk/t · $42</p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#2C4A3E] font-semibold">
              Curated Categories
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
              Every Way You See
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-[#2C4A3E] hover:underline flex items-center gap-1">
            View Full Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
          {[
            { label: 'Eyeglasses', to: '/shop?category=eyeglasses', sub: 'Rx & Non-Rx' },
            { label: 'Sunglasses', to: '/shop?category=sunglasses', sub: 'Polarized UV400' },
            { label: 'Blue-Light', to: '/shop?category=blue-light', sub: 'Screen Defense' },
            { label: 'Reading', to: '/shop?category=reading', sub: '+1.00 to +3.00' },
            { label: 'Contacts', to: '/shop?category=contact-lenses', sub: 'Daily Hydrogel' },
            { label: 'Accessories', to: '/shop?category=accessories', sub: 'Cases & Care' },
          ].map((cat) => (
            <Link
              key={cat.label}
              to={cat.to}
              className="bg-white p-5 rounded-2xl border border-hairline hover:border-[#2C4A3E] hover:shadow-sm transition group"
            >
              <Glasses className="w-5 h-5 text-[#2C4A3E] mb-3 group-hover:scale-110 transition-transform" />
              <p className="font-serif text-xl font-semibold text-ink">{cat.label}</p>
              <p className="text-xs text-muted mt-0.5">{cat.sub}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Frames */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="flex items-end justify-between mb-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-[#B47B44] font-semibold">
              Most Loved Optical Frames
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
              Bestsellers & New Arrivals
            </h2>
          </div>
          <Link to="/shop" className="text-sm font-semibold text-[#2C4A3E] hover:underline">
            Explore All
          </Link>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((product) => (
            <ProductCard
              key={product._id}
              product={product}
              onQuickTryOn={(p, v) => setTryOnTarget({ product: p, variant: v })}
            />
          ))}
        </div>
      </section>

      {/* Face Shape Guide */}
      <section className="bg-[#F2EDE4] border-y border-hairline py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-10">
            <p className="text-xs uppercase tracking-widest text-[#2C4A3E] font-semibold">
              Optician Styling Guide
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold mt-1">
              Find Frames Tailored to Your Face Shape
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {FACE_SHAPES.map((fs) => (
              <Link
                key={fs.id}
                to={`/shop?faceShape=${fs.id}`}
                className="bg-white p-5 rounded-2xl border border-hairline hover:border-[#2C4A3E] transition flex flex-col justify-between"
              >
                <div>
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-stonewarm text-[11px] font-semibold text-[#2C4A3E] mb-3">
                    {fs.name}
                  </span>
                  <p className="text-xs text-muted leading-relaxed">{fs.tip}</p>
                </div>
                <span className="mt-4 text-xs font-semibold text-ink inline-flex items-center gap-1">
                  Shop Matches <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Eye Exam & Home Try-On Dual Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 grid md:grid-cols-2 gap-6">
        <div className="bg-[#2C4A3E] text-white p-8 sm:p-10 rounded-3xl flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <Calendar className="w-7 h-7 text-[#d8c3a5]" />
            <h3 className="font-serif text-3xl font-semibold">
              Comprehensive Eye Exams & Digital Retinal Scans
            </h3>
            <p className="text-sm text-emerald-100/85 leading-relaxed">
              Book a 30-minute visit with our licensed optometrists for an updated glasses or contact lens prescription. Instant digital Rx upload to your profile.
            </p>
          </div>
          <Link
            to="/eye-exam"
            className="inline-flex items-center gap-2 self-start px-6 py-3 rounded-full bg-white text-[#1A1917] text-sm font-semibold hover:bg-stonewarm transition"
          >
            Book Appointment <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="bg-white border border-hairline p-8 sm:p-10 rounded-3xl flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <ShieldCheck className="w-7 h-7 text-[#B47B44]" />
            <h3 className="font-serif text-3xl font-semibold text-ink">
              Free 5-Frame Home Try-On Kit
            </h3>
            <p className="text-sm text-muted leading-relaxed">
              Pick up to 5 optical frames and test them in natural light for 5 days — completely free, prepaid return shipping included.
            </p>
          </div>
          <Link
            to="/home-try-on"
            className="inline-flex items-center gap-2 self-start px-6 py-3 rounded-full bg-[#1A1917] text-white text-sm font-semibold hover:bg-[#2C4A3E] transition"
          >
            Build Your 5-Frame Box <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      <VirtualTryOnModal
        isOpen={Boolean(tryOnTarget)}
        onClose={() => setTryOnTarget(null)}
        product={tryOnTarget?.product}
        initialVariant={tryOnTarget?.variant}
      />
    </div>
  );
}
