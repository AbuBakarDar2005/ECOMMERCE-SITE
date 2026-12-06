import mongoose from 'mongoose';

const variantSchema = new mongoose.Schema(
  {
    colorName: { type: String, required: true },
    colorHex: { type: String, required: true },
    secondaryHex: { type: String, default: '' },
    lensTintHex: { type: String, default: '#e8f1f5' },
    lensOpacity: { type: Number, default: 0.18 },
    sku: { type: String, required: true },
    stock: { type: Number, default: 20, min: 0 },
    priceAdjustment: { type: Number, default: 0 },
  },
  { _id: true }
);

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    brand: { type: String, default: 'Lumen Atelier' },
    category: {
      type: String,
      required: true,
      enum: ['eyeglasses', 'sunglasses', 'blue-light', 'contact-lenses', 'reading', 'accessories'],
    },
    gender: {
      type: String,
      enum: ['unisex', 'women', 'men', 'kids'],
      default: 'unisex',
    },
    frameShape: {
      type: String,
      enum: ['round', 'rectangle', 'cat-eye', 'aviator', 'wayfarer', 'geometric', 'oval', 'none'],
      default: 'round',
    },
    material: {
      type: String,
      enum: ['acetate', 'titanium', 'stainless-steel', 'tr90', 'mixed', 'hydrogel', 'accessory'],
      default: 'acetate',
    },
    frameWidth: {
      type: String,
      enum: ['narrow', 'medium', 'wide', 'universal'],
      default: 'medium',
    },
    faceShapes: [
      {
        type: String,
        enum: ['oval', 'round', 'square', 'heart', 'diamond'],
      },
    ],
    measurements: {
      lensWidth: { type: Number, default: 50 },
      bridgeWidth: { type: Number, default: 20 },
      templeLength: { type: Number, default: 145 },
      lensHeight: { type: Number, default: 42 },
      totalWidth: { type: Number, default: 138 },
      weightGrams: { type: Number, default: 22 },
    },
    contactSpecs: {
      baseCurve: String,
      diameter: String,
      waterContent: String,
      packSize: String,
      wearSchedule: String,
    },
    basePrice: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, default: null },
    rxEligible: { type: Boolean, default: true },
    homeTryOnEligible: { type: Boolean, default: true },
    polarized: { type: Boolean, default: false },
    blueLightReady: { type: Boolean, default: true },
    isBestseller: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    featured: { type: Boolean, default: false },
    description: { type: String, required: true },
    highlights: [{ type: String }],
    variants: { type: [variantSchema], required: true },
    ratingAverage: { type: Number, default: 4.8 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

productSchema.index({ name: 'text', description: 'text', brand: 'text' });

const Product = mongoose.model('Product', productSchema);
export default Product;
