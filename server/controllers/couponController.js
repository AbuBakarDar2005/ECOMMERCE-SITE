import Coupon from '../models/Coupon.js';

export async function validateCoupon(req, res, next) {
  try {
    const { code, subtotal = 0 } = req.body;
    if (!code) return res.status(400).json({ message: 'Coupon code is required' });

    const coupon = await Coupon.findOne({ code: code.trim().toUpperCase(), active: true });
    if (!coupon) {
      return res.status(404).json({ message: 'Invalid or expired promo code' });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ message: 'This promo code has expired' });
    }
    if (Number(subtotal) < coupon.minOrderAmount) {
      return res.status(400).json({
        message: `Minimum order of $${coupon.minOrderAmount} required for ${coupon.code}`,
      });
    }

    let discountAmount =
      coupon.discountType === 'percentage'
        ? (Number(subtotal) * coupon.discountValue) / 100
        : coupon.discountValue;

    if (coupon.maxDiscount) {
      discountAmount = Math.min(discountAmount, coupon.maxDiscount);
    }
    discountAmount = Number(Math.min(Number(subtotal), discountAmount).toFixed(2));

    res.json({
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountType: coupon.discountType,
        discountValue: coupon.discountValue,
      },
      discountAmount,
    });
  } catch (err) {
    next(err);
  }
}

export async function listCoupons(req, res, next) {
  try {
    const coupons = await Coupon.find({}).sort({ createdAt: -1 });
    res.json({ coupons });
  } catch (err) {
    next(err);
  }
}

export async function createCoupon(req, res, next) {
  try {
    const coupon = await Coupon.create(req.body);
    res.status(201).json({ coupon });
  } catch (err) {
    next(err);
  }
}

export async function deleteCoupon(req, res, next) {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ message: 'Coupon deleted' });
  } catch (err) {
    next(err);
  }
}
