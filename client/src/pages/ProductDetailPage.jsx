import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Camera,
  Eye,
  Heart,
  Home,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Check,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { FrameDiagramSVG } from '../components/common/FrameDiagramSVG';
import { ProductCard } from '../components/common/ProductCard';
import { LensConfiguratorModal } from '../components/optical/LensConfiguratorModal';
import { VirtualTryOnModal } from '../components/optical/VirtualTryOnModal';

export function ProductDetailPage() {
  const { slug } = useParams();
  const { user, toggleWishlist } = useAuth();
  const { addToCart, tryOnKit, toggleTryOnFrame } = useCart();
  const { addToast } = useToast();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [showMeasurements, setShowMeasurements] = useState(false);
  const [lensModalOpen, setLensModalOpen] = useState(false);
  const [tryOnOpen, setTryOnOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Contact lens quick Rx state
  const [contactPowerOd, setContactPowerOd] = useState('-2.00');
  const [contactPowerOs, setContactPowerOs] = useState('-2.00');

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [fitFeedback, setFitFeedback] = useState('true_to_size');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setLoading(true);
    setSelectedVariantIdx(0);
    apiRequest(`/products/${slug}`)
      .then((res) => {
        setProduct(res.product);
        setRelated(res.related || []);
        return apiRequest(`/reviews/${res.product._id}`);
      })
      .then((revRes) => {
        setReviews(revRes.reviews || []);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center text-muted">
        Loading optical specifications...
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-serif text-3xl font-semibold">Frame Not Found</h1>
        <Link to="/shop" className="inline-block px-6 py-2.5 rounded-full bg-[#1A1917] text-white text-sm">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const variant = product.variants?.[selectedVariantIdx] || product.variants?.[0];
  const price = product.basePrice + (variant?.priceAdjustment || 0);
  const isFrame = product.category !== 'contact-lenses' && product.category !== 'accessories';
  const isWishlisted = user?.wishlist?.some(
    (w) => (typeof w === 'string' ? w : w._id) === product._id
  );
  const isInTryOn = tryOnKit.some((p) => p._id === product._id);

  const handleDirectAdd = () => {
    if (product.category === 'contact-lenses') {
      addToCart(product, variant, {
        rxType: 'contact_rx',
        rxSource: 'manual',
        prescriptionSnapshot: {
          od: { sph: Number(contactPowerOd) },
          os: { sph: Number(contactPowerOs) },
          notes: `BC ${product.contactSpecs?.baseCurve} / DIA ${product.contactSpecs?.diameter}`,
        },
        lensIndex: product.contactSpecs?.wearSchedule || 'Daily Hydrogel',
        lensPackagePrice: 0,
        coatings: [],
      });
      addToast(`${product.name} added to bag`);
      return;
    }

    addToCart(product, variant, {
      rxType: product.category === 'accessories' ? 'non_rx' : 'frame_only',
      rxSource: 'none',
      lensIndex: product.category === 'accessories' ? 'Accessory' : 'Demo / Non-Rx',
      lensPackagePrice: 0,
      coatings: [],
    });
    addToast(`${product.name} added to bag`);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      addToast('Sign in to post a frame review', 'info');
      return;
    }
    setSubmittingReview(true);
    try {
      const res = await apiRequest(`/reviews/${product._id}`, {
        method: 'POST',
        body: JSON.stringify({
          rating,
          title: reviewTitle,
          comment: reviewComment,
          fitFeedback,
        }),
      });
      setReviews((prev) => [res.review, ...prev]);
      setProduct((p) => ({
        ...p,
        ratingAverage: res.ratingAverage,
        ratingCount: res.ratingCount,
      }));
      setReviewTitle('');
      setReviewComment('');
      addToast('Review published');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-16">
      {/* Breadcrumb */}
      <div className="text-xs text-muted flex items-center gap-2">
        <Link to="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <Link to={`/shop?category=${product.category}`} className="hover:text-ink capitalize">
          {product.category.replace('-', ' ')}
        </Link>
        <span>/</span>
        <span className="text-ink font-medium">{product.name}</span>
      </div>

      {/* Main Product Grid */}
      <div className="grid lg:grid-cols-12 gap-10">
        {/* Left Studio Stage */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-gradient-to-b from-[#F5F0E7] to-[#ECE4D7] rounded-3xl border border-hairline p-8 sm:p-12 relative">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#2C4A3E]">
                {product.brand} · SKU {variant?.sku}
              </span>
              {isFrame && (
                <button
                  onClick={() => setShowMeasurements(!showMeasurements)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                    showMeasurements
                      ? 'bg-[#1A1917] text-white border-[#1A1917]'
                      : 'bg-white text-ink border-hairline hover:border-stone-400'
                  }`}
                >
                  <Ruler className="w-3.5 h-3.5" />
                  {showMeasurements ? 'Hide Dimensions' : 'Optical Dimensions'}
                </button>
              )}
            </div>

            <div className="py-6">
              <FrameDiagramSVG
                frameShape={product.frameShape}
                category={product.category}
                colorHex={variant?.colorHex}
                secondaryHex={variant?.secondaryHex}
                lensTintHex={variant?.lensTintHex}
                lensOpacity={variant?.lensOpacity}
                showMeasurements={showMeasurements}
                measurements={product.measurements}
              />
            </div>

            {isFrame && (
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-hairline/70">
                <button
                  onClick={() => setTryOnOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white border border-ink text-xs font-semibold hover:bg-stone-50 transition"
                >
                  <Camera className="w-4 h-4 text-[#2C4A3E]" /> Virtual Try-On & PD Fit Check
                </button>
                <div className="text-xs text-muted">
                  Size: <strong className="text-ink capitalize">{product.frameWidth}</strong> (
                  {product.measurements?.lensWidth}-{product.measurements?.bridgeWidth}-
                  {product.measurements?.templeLength} mm)
                </div>
              </div>
            )}
          </div>

          {/* Measurements Cards */}
          {isFrame && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Lens Width', val: `${product.measurements?.lensWidth} mm` },
                { label: 'Bridge Width', val: `${product.measurements?.bridgeWidth} mm` },
                { label: 'Temple Arm', val: `${product.measurements?.templeLength} mm` },
                { label: 'Weight', val: `${product.measurements?.weightGrams} g` },
              ].map((m) => (
                <div key={m.label} className="bg-white p-3.5 rounded-xl border border-hairline text-center">
                  <p className="text-[11px] uppercase tracking-wider text-muted">{m.label}</p>
                  <p className="font-serif text-xl font-semibold text-ink mt-0.5">{m.val}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Purchase Panel */}
        <div className="lg:col-span-5 space-y-6">
          <div>
            <div className="flex items-center gap-2 text-xs text-muted mb-2">
              <span className="flex items-center gap-1 text-amber-600 font-semibold">
                <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                {product.ratingAverage?.toFixed(1)}
              </span>
              <span>({reviews.length} reviews)</span>
              <span>·</span>
              <span className="capitalize">{product.material.replace('-', ' ')}</span>
            </div>

            <h1 className="font-serif text-4xl font-semibold text-ink">{product.name}</h1>

            <div className="flex items-baseline gap-3 mt-2">
              <span className="font-serif text-3xl font-bold text-ink">${price}</span>
              {product.compareAtPrice && (
                <span className="text-sm text-muted line-through">${product.compareAtPrice}</span>
              )}
              <span className="text-xs font-medium text-[#2C4A3E]">
                {product.rxEligible && isFrame ? 'Includes standard Rx or non-Rx lenses' : ''}
              </span>
            </div>
          </div>

          <p className="text-sm text-muted leading-relaxed">{product.description}</p>

          {/* Variant Selector */}
          <div className="space-y-2.5">
            <div className="flex justify-between text-xs">
              <span className="font-semibold uppercase tracking-wider text-muted">
                Color: <span className="text-ink">{variant?.colorName}</span>
              </span>
              <span className="text-[#2C4A3E] font-medium">
                {variant?.stock > 0 ? `${variant.stock} in stock` : 'Out of stock'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.variants?.map((v, i) => (
                <button
                  key={v.sku}
                  onClick={() => setSelectedVariantIdx(i)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition ${
                    i === selectedVariantIdx
                      ? 'border-[#1A1917] bg-white shadow-sm'
                      : 'border-hairline bg-[#FAF8F5] hover:border-stone-400'
                  }`}
                >
                  <span
                    className="w-4 h-4 rounded-full border border-black/15"
                    style={{ backgroundColor: v.colorHex }}
                  />
                  {v.colorName}
                </button>
              ))}
            </div>
          </div>

          {/* Contact Lens Power Picker */}
          {product.category === 'contact-lenses' && (
            <div className="bg-white p-4 rounded-2xl border border-hairline space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2C4A3E]">
                Select Contact Lens Power (SPH)
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-muted mb-1">OD (Right Eye)</label>
                  <select
                    value={contactPowerOd}
                    onChange={(e) => setContactPowerOd(e.target.value)}
                    className="w-full border border-hairline rounded-lg px-3 py-2 text-sm bg-[#FAF8F5]"
                  >
                    {['-0.50', '-1.00', '-1.50', '-2.00', '-2.50', '-3.00', '-3.50', '-4.00', '-5.00', '+1.00', '+2.00'].map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-muted mb-1">OS (Left Eye)</label>
                  <select
                    value={contactPowerOs}
                    onChange={(e) => setContactPowerOs(e.target.value)}
                    className="w-full border border-hairline rounded-lg px-3 py-2 text-sm bg-[#FAF8F5]"
                  >
                    {['-0.50', '-1.00', '-1.50', '-2.00', '-2.50', '-3.00', '-3.50', '-4.00', '-5.00', '+1.00', '+2.00'].map((p) => (
                      <option key={p} value={p}>{p}</option>
                    ))}
                  </select>
                </div>
              </div>
              <p className="text-[11px] text-muted">
                Specs: BC {product.contactSpecs?.baseCurve} · DIA {product.contactSpecs?.diameter} · {product.contactSpecs?.waterContent}
              </p>
            </div>
          )}

          {/* Primary CTAs */}
          <div className="space-y-2.5 pt-2">
            {isFrame && product.rxEligible ? (
              <>
                <button
                  onClick={() => setLensModalOpen(true)}
                  disabled={variant?.stock === 0}
                  className="w-full py-3.5 rounded-full bg-[#2C4A3E] text-white text-sm font-semibold hover:bg-[#21382f] transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <Eye className="w-4 h-4" /> Select Lenses & Prescription
                </button>
                <button
                  onClick={handleDirectAdd}
                  disabled={variant?.stock === 0}
                  className="w-full py-3 rounded-full bg-white border border-ink text-ink text-sm font-semibold hover:bg-stonewarm transition flex items-center justify-center gap-2"
                >
                  <ShoppingBag className="w-4 h-4" /> Quick Add (Frame / Non-Rx) — ${price}
                </button>
              </>
            ) : (
              <button
                onClick={handleDirectAdd}
                disabled={variant?.stock === 0}
                className="w-full py-3.5 rounded-full bg-[#1A1917] text-white text-sm font-semibold hover:bg-[#2C4A3E] transition flex items-center justify-center gap-2"
              >
                <ShoppingBag className="w-4 h-4" /> Add to Bag — ${price}
              </button>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              {product.homeTryOnEligible && (
                <button
                  onClick={() => {
                    const res = toggleTryOnFrame(product);
                    if (res.action === 'limit_reached') {
                      addToast('Home Try-On kit holds up to 5 frames', 'info');
                    } else {
                      addToast(
                        res.action === 'added' ? 'Added to Home Try-On box' : 'Removed from Home Try-On box',
                        'info'
                      );
                    }
                  }}
                  className={`py-2.5 rounded-full border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                    isInTryOn
                      ? 'bg-[#2C4A3E] text-white border-[#2C4A3E]'
                      : 'bg-white border-hairline text-ink hover:border-ink'
                  }`}
                >
                  {isInTryOn ? <Check className="w-3.5 h-3.5" /> : <Home className="w-3.5 h-3.5" />}
                  {isInTryOn ? 'In Try-On Box' : 'Try at Home Free'}
                </button>
              )}

              <button
                onClick={async () => {
                  if (!user) {
                    addToast('Sign in to save frames to your wishlist', 'info');
                    return;
                  }
                  await toggleWishlist(product._id);
                  addToast(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
                }}
                className={`py-2.5 rounded-full border text-xs font-semibold flex items-center justify-center gap-1.5 transition ${
                  !product.homeTryOnEligible ? 'col-span-2' : ''
                } ${
                  isWishlisted
                    ? 'bg-rose-50 border-rose-300 text-rose-700'
                    : 'bg-white border-hairline text-ink hover:border-ink'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-rose-500' : ''}`} />
                {isWishlisted ? 'Saved' : 'Wishlist'}
              </button>
            </div>
          </div>

          {/* Highlights */}
          <div className="bg-white p-5 rounded-2xl border border-hairline space-y-2.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted">
              Craftsmanship & Included Guarantees
            </p>
            <ul className="space-y-1.5 text-xs text-ink">
              {product.highlights?.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#2C4A3E] shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="pt-10 border-t border-hairline grid lg:grid-cols-12 gap-10">
        <div className="lg:col-span-5 space-y-4">
          <h2 className="font-serif text-3xl font-semibold">Verified Optical Reviews</h2>
          <p className="text-sm text-muted">
            Average rating <strong>{product.ratingAverage?.toFixed(1)} / 5</strong> across {reviews.length} customer reviews.
          </p>

          <form onSubmit={handleReviewSubmit} className="bg-white p-5 rounded-2xl border border-hairline space-y-3">
            <p className="font-semibold text-sm">Write a Review</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-muted mb-1">Rating</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full border border-hairline rounded-lg px-2.5 py-1.5 text-sm bg-[#FAF8F5]"
                >
                  {[5, 4, 3, 2, 1].map((r) => (
                    <option key={r} value={r}>{r} Stars</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs text-muted mb-1">Frame Fit</label>
                <select
                  value={fitFeedback}
                  onChange={(e) => setFitFeedback(e.target.value)}
                  className="w-full border border-hairline rounded-lg px-2.5 py-1.5 text-sm bg-[#FAF8F5]"
                >
                  <option value="runs_small">Runs Small</option>
                  <option value="true_to_size">True to Size</option>
                  <option value="runs_large">Runs Large</option>
                </select>
              </div>
            </div>
            <input
              type="text"
              required
              placeholder="Headline (e.g. Lightweight & crisp optics)"
              value={reviewTitle}
              onChange={(e) => setReviewTitle(e.target.value)}
              className="w-full border border-hairline rounded-lg px-3 py-2 text-sm bg-[#FAF8F5]"
            />
            <textarea
              rows={3}
              required
              placeholder="Share how the frame fits and feels..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              className="w-full border border-hairline rounded-lg px-3 py-2 text-sm bg-[#FAF8F5]"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="px-5 py-2 rounded-full bg-[#1A1917] text-white text-xs font-semibold hover:bg-[#2C4A3E]"
            >
              {submittingReview ? 'Publishing...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {reviews.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-hairline text-sm text-muted">
              No reviews yet. Be the first to review {product.name}.
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev._id} className="bg-white p-5 rounded-2xl border border-hairline space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex text-amber-500">
                      {Array.from({ length: rev.rating }).map((_, idx) => (
                        <Star key={idx} className="w-3.5 h-3.5 fill-amber-500" />
                      ))}
                    </div>
                    <span className="font-semibold text-sm">{rev.title}</span>
                  </div>
                  <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-stonewarm capitalize">
                    Fit: {rev.fitFeedback?.replace(/_/g, ' ')}
                  </span>
                </div>
                <p className="text-sm text-muted leading-relaxed">{rev.comment}</p>
                <p className="text-xs text-muted">
                  By <strong className="text-ink">{rev.userName}</strong>
                  {rev.verifiedPurchase && (
                    <span className="ml-2 text-[#2C4A3E] font-semibold">· Verified Buyer</span>
                  )}
                </p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Related Frames */}
      {related.length > 0 && (
        <section className="pt-8 border-t border-hairline">
          <h2 className="font-serif text-3xl font-semibold mb-6">You Might Also Like</h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}

      <LensConfiguratorModal
        isOpen={lensModalOpen}
        onClose={() => setLensModalOpen(false)}
        product={product}
        variant={variant}
        onConfirm={(lensConfig) => {
          addToCart(product, variant, lensConfig);
          addToast(`${product.name} with custom lenses added to bag`);
        }}
      />

      <VirtualTryOnModal
        isOpen={tryOnOpen}
        onClose={() => setTryOnOpen(false)}
        product={product}
        initialVariant={variant}
      />
    </div>
  );
}
