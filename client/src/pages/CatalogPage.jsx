import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Search, X } from 'lucide-react';
import { apiRequest } from '../api/client';
import { ProductCard } from '../components/common/ProductCard';
import { VirtualTryOnModal } from '../components/optical/VirtualTryOnModal';

const CATEGORIES = [
  { value: 'all', label: 'All Eyewear' },
  { value: 'eyeglasses', label: 'Eyeglasses' },
  { value: 'sunglasses', label: 'Sunglasses' },
  { value: 'blue-light', label: 'Blue-Light' },
  { value: 'reading', label: 'Reading' },
  { value: 'contact-lenses', label: 'Contact Lenses' },
  { value: 'accessories', label: 'Accessories' },
];

const SHAPES = ['all', 'round', 'rectangle', 'cat-eye', 'aviator', 'wayfarer', 'geometric', 'oval'];
const MATERIALS = ['all', 'acetate', 'titanium', 'stainless-steel', 'tr90'];
const WIDTHS = ['all', 'narrow', 'medium', 'wide'];
const GENDERS = ['all', 'unisex', 'women', 'men', 'kids'];

export function CatalogPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [tryOnTarget, setTryOnTarget] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const category = searchParams.get('category') || 'all';
  const frameShape = searchParams.get('frameShape') || 'all';
  const material = searchParams.get('material') || 'all';
  const frameWidth = searchParams.get('frameWidth') || 'all';
  const gender = searchParams.get('gender') || 'all';
  const faceShape = searchParams.get('faceShape') || 'all';
  const polarized = searchParams.get('polarized') === 'true';
  const rxEligible = searchParams.get('rxEligible') === 'true';
  const sort = searchParams.get('sort') || 'featured';
  const search = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(search);

  useEffect(() => {
    setSearchInput(search);
  }, [search]);

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'all' || val === false) {
      next.delete(key);
    } else {
      next.set(key, String(val));
    }
    setSearchParams(next);
  };

  const clearAll = () => {
    setSearchParams({});
    setSearchInput('');
  };

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const qs = searchParams.toString();
      const res = await apiRequest(`/products?${qs}`);
      setProducts(res.products || []);
      setTotal(res.total || 0);
    } catch {
      setProducts([]);
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', searchInput.trim());
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-hairline">
        <div>
          <p className="text-xs uppercase tracking-widest text-[#2C4A3E] font-semibold">
            Optical Collection
          </p>
          <h1 className="font-serif text-4xl font-semibold capitalize">
            {category === 'all' ? 'All Frames & Vision Care' : category.replace('-', ' ')}
          </h1>
          <p className="text-sm text-muted mt-1">{total} precision optical products</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search frames..."
              className="pl-9 pr-4 py-2 rounded-full border border-hairline bg-white text-sm focus:outline-none focus:border-[#2C4A3E] w-56"
            />
          </form>

          <select
            value={sort}
            onChange={(e) => updateParam('sort', e.target.value)}
            className="px-4 py-2 rounded-full border border-hairline bg-white text-sm font-medium focus:outline-none"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="rating">Highest Rated</option>
            <option value="newest">Newest Arrivals</option>
          </select>

          <button
            onClick={() => setFiltersOpen(!filtersOpen)}
            className="lg:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-hairline bg-white text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" /> Filters
          </button>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2 py-5">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => updateParam('category', c.value)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition ${
              category === c.value
                ? 'bg-[#1A1917] text-white border-[#1A1917]'
                : 'bg-white text-ink border-hairline hover:border-[#2C4A3E]'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-12 gap-8">
        {/* Sidebar Filters */}
        <aside
          className={`lg:col-span-3 space-y-6 ${
            filtersOpen ? 'block' : 'hidden lg:block'
          }`}
        >
          <div className="bg-white p-5 rounded-2xl border border-hairline space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-sm">Refine Fit & Specs</h3>
              <button onClick={clearAll} className="text-xs text-[#2C4A3E] hover:underline">
                Reset All
              </button>
            </div>

            {/* Frame Shape */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                Frame Shape
              </p>
              <div className="flex flex-wrap gap-1.5">
                {SHAPES.map((s) => (
                  <button
                    key={s}
                    onClick={() => updateParam('frameShape', s)}
                    className={`px-2.5 py-1 rounded-lg text-xs capitalize border ${
                      frameShape === s
                        ? 'bg-[#2C4A3E] text-white border-[#2C4A3E]'
                        : 'bg-[#FAF8F5] text-ink border-hairline'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            {/* Material */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                Material
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MATERIALS.map((m) => (
                  <button
                    key={m}
                    onClick={() => updateParam('material', m)}
                    className={`px-2.5 py-1 rounded-lg text-xs capitalize border ${
                      material === m
                        ? 'bg-[#2C4A3E] text-white border-[#2C4A3E]'
                        : 'bg-[#FAF8F5] text-ink border-hairline'
                    }`}
                  >
                    {m.replace('-', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Frame Width */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                Frame Width
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {WIDTHS.map((w) => (
                  <button
                    key={w}
                    onClick={() => updateParam('frameWidth', w)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs capitalize border ${
                      frameWidth === w
                        ? 'bg-[#2C4A3E] text-white border-[#2C4A3E]'
                        : 'bg-[#FAF8F5] text-ink border-hairline'
                    }`}
                  >
                    {w}
                  </button>
                ))}
              </div>
            </div>

            {/* Fit / Gender */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                Collection
              </p>
              <div className="flex flex-wrap gap-1.5">
                {GENDERS.map((g) => (
                  <button
                    key={g}
                    onClick={() => updateParam('gender', g)}
                    className={`px-2.5 py-1 rounded-lg text-xs capitalize border ${
                      gender === g
                        ? 'bg-[#2C4A3E] text-white border-[#2C4A3E]'
                        : 'bg-[#FAF8F5] text-ink border-hairline'
                    }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            {/* Optical Features */}
            <div className="space-y-2 pt-2 border-t border-hairline">
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={rxEligible}
                  onChange={(e) => updateParam('rxEligible', e.target.checked)}
                  className="accent-[#2C4A3E]"
                />
                Prescription Eligible Only
              </label>
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={polarized}
                  onChange={(e) => updateParam('polarized', e.target.checked)}
                  className="accent-[#2C4A3E]"
                />
                Polarized Sun Lenses
              </label>
            </div>

            {faceShape !== 'all' && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs text-emerald-950">
                <span>Face: <strong className="capitalize">{faceShape}</strong></span>
                <button onClick={() => updateParam('faceShape', 'all')}>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-80 rounded-2xl bg-stonewarm animate-pulse border border-hairline"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-2xl border border-hairline p-12 text-center space-y-3">
              <p className="font-serif text-2xl font-semibold">No matching eyewear found</p>
              <p className="text-sm text-muted">
                Try clearing one of your frame shape, material, or width filters.
              </p>
              <button
                onClick={clearAll}
                className="px-5 py-2 rounded-full bg-[#1A1917] text-white text-sm font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {products.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onQuickTryOn={(p, v) => setTryOnTarget({ product: p, variant: v })}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <VirtualTryOnModal
        isOpen={Boolean(tryOnTarget)}
        onClose={() => setTryOnTarget(null)}
        product={tryOnTarget?.product}
        initialVariant={tryOnTarget?.variant}
      />
    </div>
  );
}
