import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Camera, Star, Home, Check } from 'lucide-react';
import { FrameDiagramSVG } from './FrameDiagramSVG';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

export function ProductCard({ product, onQuickTryOn }) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const { user, toggleWishlist } = useAuth();
  const { tryOnKit, toggleTryOnFrame } = useCart();
  const { addToast } = useToast();

  const variant = product.variants?.[selectedIdx] || product.variants?.[0] || {};
  const price = product.basePrice + (variant.priceAdjustment || 0);

  const isWishlisted = user?.wishlist?.some(
    (w) => (typeof w === 'string' ? w : w._id) === product._id
  );
  const isInTryOn = tryOnKit.some((p) => p._id === product._id);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      addToast('Sign in to save frames to your wishlist', 'info');
      return;
    }
    try {
      await toggleWishlist(product._id);
      addToast(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const handleTryOnKit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const res = toggleTryOnFrame(product);
    if (res.action === 'limit_reached') {
      addToast('Home Try-On kit holds up to 5 frames', 'info');
    } else if (res.action === 'added') {
      addToast(`${product.name} added to Home Try-On kit`);
    } else {
      addToast(`${product.name} removed from Home Try-On kit`, 'info');
    }
  };

  return (
    <div className="group bg-white rounded-2xl border border-hairline overflow-hidden flex flex-col transition-all duration-300 hover:shadow-[0_14px_34px_-14px_rgba(26,25,23,0.16)] hover:-translate-y-0.5">
      {/* Studio Display Stage */}
      <Link
        to={`/product/${product.slug}`}
        className="relative block bg-gradient-to-b from-[#F7F3EC] to-[#EFE9DF] pt-6 pb-4 px-5"
      >
        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {product.isBestseller && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#1A1917] text-white">
              Bestseller
            </span>
          )}
          {product.isNewArrival && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-[#2C4A3E] text-white">
              New
            </span>
          )}
          {product.polarized && (
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-100 text-amber-900 border border-amber-300/60">
              Polarized
            </span>
          )}
        </div>

        {/* Wishlist & Try-On Quick Actions */}
        <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-10">
          <button
            onClick={handleWishlist}
            className={`w-8 h-8 rounded-full flex items-center justify-center border transition ${
              isWishlisted
                ? 'bg-rose-50 border-rose-300 text-rose-600'
                : 'bg-white/85 border-hairline text-muted hover:text-ink'
            }`}
            title="Save to wishlist"
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-rose-500' : ''}`} />
          </button>

          {product.category !== 'contact-lenses' &&
            product.category !== 'accessories' &&
            onQuickTryOn && (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onQuickTryOn(product, variant);
                }}
                className="w-8 h-8 rounded-full flex items-center justify-center bg-white/85 border border-hairline text-muted hover:text-[#2C4A3E] hover:border-[#2C4A3E] transition"
                title="Virtual Try-On"
              >
                <Camera className="w-4 h-4" />
              </button>
            )}
        </div>

        <div className="py-4 transition-transform duration-300 group-hover:scale-[1.04]">
          <FrameDiagramSVG
            frameShape={product.frameShape}
            category={product.category}
            colorHex={variant.colorHex}
            secondaryHex={variant.secondaryHex}
            lensTintHex={variant.lensTintHex}
            lensOpacity={variant.lensOpacity}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-muted mt-1">
          <span className="capitalize">{product.material.replace('-', ' ')}</span>
          {product.frameWidth !== 'universal' && (
            <span className="capitalize">{product.frameWidth} fit · {product.measurements?.totalWidth}mm</span>
          )}
        </div>
      </Link>

      {/* Info Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2">
            <Link to={`/product/${product.slug}`} className="hover:text-[#2C4A3E] transition">
              <h3 className="font-serif text-xl font-semibold leading-tight text-ink">
                {product.name}
              </h3>
            </Link>
            <div className="text-right shrink-0">
              <span className="font-semibold text-ink">${price}</span>
              {product.compareAtPrice && (
                <span className="block text-xs text-muted line-through">
                  ${product.compareAtPrice}
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-1 text-xs text-muted">
            <span className="flex items-center gap-1 text-amber-600 font-medium">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              {product.ratingAverage?.toFixed(1)}
            </span>
            <span>·</span>
            <span className="capitalize">{product.category.replace('-', ' ')}</span>
            {product.rxEligible && (
              <>
                <span>·</span>
                <span className="text-[#2C4A3E] font-medium">Rx Ready</span>
              </>
            )}
          </div>
        </div>

        {/* Color Swatches + Home Try-On */}
        <div className="flex items-center justify-between pt-2 border-t border-hairline/70">
          <div className="flex items-center gap-1.5">
            {product.variants?.map((v, idx) => (
              <button
                key={v.sku}
                onClick={() => setSelectedIdx(idx)}
                title={v.colorName}
                className={`w-5 h-5 rounded-full border-2 transition ${
                  idx === selectedIdx
                    ? 'border-[#1A1917] scale-110'
                    : 'border-white ring-1 ring-stone-300 hover:scale-105'
                }`}
                style={{ backgroundColor: v.colorHex }}
              />
            ))}
          </div>

          {product.homeTryOnEligible && (
            <button
              onClick={handleTryOnKit}
              className={`inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1 rounded-full border transition ${
                isInTryOn
                  ? 'bg-[#2C4A3E] text-white border-[#2C4A3E]'
                  : 'bg-[#FAF8F5] text-ink border-hairline hover:border-[#2C4A3E]'
              }`}
            >
              {isInTryOn ? <Check className="w-3 h-3" /> : <Home className="w-3 h-3" />}
              {isInTryOn ? 'In Try-On' : 'Home Try-On'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
