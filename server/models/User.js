import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const addressSchema = new mongoose.Schema(
  {
    label: { type: String, default: 'Home' },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    postalCode: { type: String, required: true },
    country: { type: String, default: 'United States' },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const eyePowerSchema = new mongoose.Schema(
  {
    sph: { type: Number, default: 0 },
    cyl: { type: Number, default: 0 },
    axis: { type: Number, default: 0 },
    add: { type: Number, default: 0 },
  },
  { _id: false }
);

const prescriptionSchema = new mongoose.Schema(
  {
    label: { type: String, required: true },
    rxType: {
      type: String,
      enum: ['single_vision', 'progressive', 'reading'],
      default: 'single_vision',
    },
    od: { type: eyePowerSchema, default: () => ({}) },
    os: { type: eyePowerSchema, default: () => ({}) },
    pd: { type: Number, default: 63 },
    pdDual: { type: Boolean, default: false },
    pdRight: { type: Number, default: 31.5 },
    pdLeft: { type: Number, default: 31.5 },
    doctorName: { type: String, default: '' },
    clinicName: { type: String, default: '' },
    issuedDate: { type: Date, default: Date.now },
    expiresAt: { type: Date },
    notes: { type: String, default: '' },
  },
  { _id: true, timestamps: true }
);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    phone: { type: String, default: '' },
    addresses: [addressSchema],
    prescriptions: [prescriptionSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    homeTryOnKit: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
  },
  { timestamps: true }
);

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', userSchema);
export default User;
