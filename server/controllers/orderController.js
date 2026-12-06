import Order from '../models/Order.js';
import Product from '../models/Product.js';
import Coupon from '../models/Coupon.js';
import User from '../models/User.js';

function generateOrderNumber() {
  const random = Math.floor(10000 + Math.random() * 89999);
  return `LUM-${new Date().getFullYear()}-${random}`;
}

export async function createOrder(req, res, next) {
  try {
    const {
      items,
      shippingAddress,
      shippingMethod = 'standard',
      paymentMethod = 'card',
      couponCode = '',
      orderType = 'purchase',
    } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Order must contain at least one item' });
    }

    if (!shippingAddress || !shippingAddress.fullName || !shippingAddress.street || !shippingAddress.email) {
      return res.status(400).json({ message: 'Complete shipping address is required' });
    }

    let subtotal = 0;
    let needsRxReview = false;
    const resolvedItems = [];

    for (const item of items) {
      const product = await Product.findById(item.productId);
      if (!product) {
        return res.status(404).json({ message: `Product not found: ${item.productId}` });
      }

      const variant =
        product.variants.find((v) => v.sku === item.sku) || product.variants[0];

      const qty = Math.max(1, Number(item.quantity) || 1);

      if (orderType === 'purchase' && variant.stock < qty) {
        return res.status(400).json({
          message: `Insufficient stock for ${product.name} (${variant.colorName})`,
        });
      }

      const unitPrice =
        orderType === 'home_try_on'
          ? 0
          : product.basePrice + (variant.priceAdjustment || 0);

      const lensConfig = item.lensConfig || { rxType: 'non_rx', rxSource: 'none' };
      const lensPkgPrice = orderType === 'home_try_on' ? 0 : Number(lensConfig.lensPackagePrice) || 0;
      const coatingsPrice =
        orderType === 'home_try_on'
          ? 0
          : (lensConfig.coatings || []).reduce((acc, c) => acc + (Number(c.price) || 0), 0);

      if (['single_vision', 'progressive', 'reading', 'contact_rx'].includes(lensConfig.rxType)) {
        needsRxReview = true;
      }

      const itemTotal = Number(((unitPrice + lensPkgPrice + coatingsPrice) * qty).toFixed(2));
      subtotal += itemTotal;

      resolvedItems.push({
        product: product._id,
        productName: product.name,
        slug: product.slug,
        category: product.category,
        frameShape: product.frameShape,
        variant: {
          colorName: variant.colorName,
          colorHex: variant.colorHex,
          lensTintHex: variant.lensTintHex,
          sku: variant.sku,
        },
        quantity: qty,
        unitPrice,
        lensConfig,
        itemTotal,
      });

      if (orderType === 'purchase') {
        variant.stock = Math.max(0, variant.stock - qty);
        await product.save();
      }
    }

    // Coupon check
    let discountAmount = 0;
    let appliedCoupon = '';
    if (orderType === 'purchase' && couponCode && couponCode.trim()) {
      const coupon = await Coupon.findOne({
        code: couponCode.trim().toUpperCase(),
        active: true,
      });
      if (coupon && subtotal >= coupon.minOrderAmount) {
        appliedCoupon = coupon.code;
        if (coupon.discountType === 'percentage') {
          discountAmount = (subtotal * coupon.discountValue) / 100;
          if (coupon.maxDiscount) {
            discountAmount = Math.min(discountAmount, coupon.maxDiscount);
          }
        } else {
          discountAmount = coupon.discountValue;
        }
        discountAmount = Number(Math.min(subtotal, discountAmount).toFixed(2));
        coupon.usageCount += 1;
        await coupon.save();
      }
    }

    const discountedSubtotal = Math.max(0, subtotal - discountAmount);
    const shippingCost =
      orderType === 'home_try_on' || shippingMethod === 'in_store'
        ? 0
        : shippingMethod === 'express'
        ? 18
        : discountedSubtotal >= 95
        ? 0
        : 9;

    const taxAmount = orderType === 'home_try_on' ? 0 : Number((discountedSubtotal * 0.08).toFixed(2));
    const totalAmount = Number((discountedSubtotal + shippingCost + taxAmount).toFixed(2));

    const orderNumber = generateOrderNumber();
    const rxVerificationStatus =
      orderType === 'home_try_on' || !needsRxReview ? 'not_required' : 'pending_review';

    const order = await Order.create({
      orderNumber,
      user: req.user ? req.user._id : null,
      orderType,
      items: resolvedItems,
      shippingAddress,
      shippingMethod: orderType === 'home_try_on' ? 'home_try_on' : shippingMethod,
      paymentMethod: orderType === 'home_try_on' ? 'free_trial' : paymentMethod,
      paymentStatus: orderType === 'home_try_on' ? 'authorized' : paymentMethod === 'cod' ? 'pending' : 'paid',
      couponCode: appliedCoupon,
      discountAmount,
      subtotal: Number(subtotal.toFixed(2)),
      shippingCost,
      taxAmount,
      totalAmount,
      status: 'placed',
      rxVerificationStatus,
      trackingNumber: `LUMTRK${Math.floor(10000000 + Math.random() * 89999999)}`,
      estimatedDelivery: new Date(Date.now() + (shippingMethod === 'express' ? 3 : 6) * 86400000),
      timeline: [
        {
          status: 'placed',
          note:
            orderType === 'home_try_on'
              ? '5-Day Free Home Try-On kit order received'
              : needsRxReview
              ? 'Order placed — queued for optician prescription verification'
              : 'Order placed & ready for optical inspection',
        },
      ],
    });

    if (req.user && orderType === 'home_try_on') {
      await User.findByIdAndUpdate(req.user._id, { $set: { homeTryOnKit: [] } });
    }

    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

export async function getMyOrders(req, res, next) {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function trackOrder(req, res, next) {
  try {
    const order = await Order.findOne({ orderNumber: req.params.orderNumber.toUpperCase() });
    if (!order) return res.status(404).json({ message: 'Order not found' });
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

export async function getAllOrders(req, res, next) {
  try {
    const orders = await Order.find({})
      .populate('user', 'name email')
      .sort({ createdAt: -1 });
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

export async function updateOrderStatus(req, res, next) {
  try {
    const { status, rxVerificationStatus, note, trackingNumber } = req.body;
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

    if (status) order.status = status;
    if (rxVerificationStatus) order.rxVerificationStatus = rxVerificationStatus;
    if (trackingNumber) order.trackingNumber = trackingNumber;

    if (status || note || rxVerificationStatus) {
      order.timeline.push({
        status: status || order.status,
        note: note || `Updated status to ${status || order.status}`,
      });
    }

    await order.save();
    res.json({ order });
  } catch (err) {
    next(err);
  }
}
