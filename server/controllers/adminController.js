import Order from '../models/Order.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';

export async function getDashboardStats(req, res, next) {
  try {
    const [orders, products, customerCount, appointments] = await Promise.all([
      Order.find({}).sort({ createdAt: -1 }),
      Product.find({}),
      User.countDocuments({ role: 'customer' }),
      Appointment.find({ status: 'confirmed' }),
    ]);

    const totalRevenue = orders
      .filter((o) => o.status !== 'cancelled' && o.orderType === 'purchase')
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const pendingRxCount = orders.filter(
      (o) => o.rxVerificationStatus === 'pending_review'
    ).length;

    const lowStockItems = [];
    for (const p of products) {
      for (const v of p.variants) {
        if (v.stock <= 10) {
          lowStockItems.push({
            productId: p._id,
            productName: p.name,
            colorName: v.colorName,
            sku: v.sku,
            stock: v.stock,
          });
        }
      }
    }

    res.json({
      stats: {
        totalRevenue: Number(totalRevenue.toFixed(2)),
        totalOrders: orders.length,
        totalProducts: products.length,
        customerCount,
        pendingRxCount,
        upcomingAppointments: appointments.length,
      },
      lowStockItems,
      recentOrders: orders.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
}
