import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    productName: { type: String, required: true },
    slug: { type: String, required: true },
    category: { type: String, default: 'eyeglasses' },
    frameShape: { type: String, default: 'round' },
    variant: {
      colorName: { type: String, required: true },
      colorHex: { type: String, required: true },
      lensTintHex: { type: String, default: '#e8f1f5' },
      sku: { type: String, required: true },
    },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true },
    lensConfig: {
      rxType: {
        type: String,
        enum: ['single_vision', 'progressive', 'reading', 'non_rx', 'frame_only', 'home_try_on', 'contact_rx'],
        default: 'non_rx',
      },
      rxSource: {
        type: String,
        enum: ['manual', 'saved', 'upload', 'send_later', 'none'],
        default: 'none',
      },
      prescriptionSnapshot: {
        od: {
          sph: Number,
          cyl: Number,
          axis: Number,
          add: Number,
        },
        os: {
          sph: Number,
          cyl: Number,
          axis: Number,
          add: Number,
        },
        pd: Number,
        pdRight: Number,
        pdLeft: Number,
        doctorName: String,
        uploadedFileName: String,
        notes: String,
      },
      lensIndex: { type: String, default: '1.50 Standard' },
      lensPackagePrice: { type: Number, default: 0 },
      coatings: [
        {
          id: String,
          name: String,
          price: Number,
        },
      ],
      tintOption: { type: String, default: 'Clear' },
    },
    itemTotal: { type: Number, required: true },
  },
  { _id: true }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    orderType: { type: String, enum: ['purchase', 'home_try_on'], default: 'purchase' },
    items: { type: [orderItemSchema], required: true },
    shippingAddress: {
      fullName: { type: String, required: true },
      email: { type: String, required: true },
      phone: { type: String, required: true },
      street: { type: String, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      postalCode: { type: String, required: true },
      country: { type: String, default: 'United States' },
    },
    shippingMethod: {
      type: String,
      enum: ['standard', 'express', 'in_store', 'home_try_on'],
      default: 'standard',
    },
    paymentMethod: {
      type: String,
      enum: ['card', 'hsa_fsa', 'cod', 'free_trial'],
      default: 'card',
    },
    paymentStatus: {
      type: String,
      enum: ['paid', 'pending', 'authorized', 'refunded'],
      default: 'paid',
    },
    couponCode: { type: String, default: '' },
    discountAmount: { type: Number, default: 0 },
    subtotal: { type: Number, required: true },
    shippingCost: { type: Number, default: 0 },
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    status: {
      type: String,
      enum: ['placed', 'rx_verified', 'lab_grinding', 'quality_check', 'shipped', 'delivered', 'cancelled'],
      default: 'placed',
    },
    rxVerificationStatus: {
      type: String,
      enum: ['not_required', 'pending_review', 'approved', 'needs_clarification'],
      default: 'not_required',
    },
    trackingNumber: { type: String, default: '' },
    estimatedDelivery: { type: Date },
    timeline: [
      {
        status: String,
        note: String,
        updatedAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
export default Order;
