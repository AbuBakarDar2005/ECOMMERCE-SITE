import Review from '../models/Review.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

export async function getProductReviews(req, res, next) {
  try {
    const reviews = await Review.find({ product: req.params.productId }).sort({ createdAt: -1 });
    res.json({ reviews });
  } catch (err) {
    next(err);
  }
}

export async function createReview(req, res, next) {
  try {
    const { productId } = req.params;
    const { rating, title, comment, fitFeedback } = req.body;

    if (!rating || !title || !comment) {
      return res.status(400).json({ message: 'Rating, title, and comment are required' });
    }

    const existing = await Review.findOne({ product: productId, user: req.user._id });
    if (existing) {
      return res.status(409).json({ message: 'You have already reviewed this frame' });
    }

    const purchased = await Order.exists({
      user: req.user._id,
      'items.product': productId,
      orderType: 'purchase',
    });

    const review = await Review.create({
      product: productId,
      user: req.user._id,
      userName: req.user.name,
      rating: Number(rating),
      title,
      comment,
      fitFeedback: fitFeedback || 'true_to_size',
      verifiedPurchase: Boolean(purchased),
    });

    const allReviews = await Review.find({ product: productId });
    const count = allReviews.length;
    const avg = count
      ? Number((allReviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(1))
      : 4.8;

    await Product.findByIdAndUpdate(productId, {
      ratingAverage: avg,
      ratingCount: count,
    });

    res.status(201).json({ review, ratingAverage: avg, ratingCount: count });
  } catch (err) {
    next(err);
  }
}
