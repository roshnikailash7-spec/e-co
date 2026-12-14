const Order = require('../models/Order');
const Product = require('../models/Product');
const User = require('../models/User');

async function getDashboardStats() {
  const [totalOrders, totalProducts, totalUsers, revenueAgg, statusAgg, recentOrders] =
    await Promise.all([
      Order.countDocuments(),
      Product.countDocuments(),
      User.countDocuments(),
      Order.aggregate([
        { $match: { status: { $ne: 'CANCELLED' } } },
        { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' } } },
      ]),
      Order.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Order.find().populate('user', 'name email').sort({ createdAt: -1 }).limit(5),
    ]);

  const totalRevenue = Number((revenueAgg[0]?.totalRevenue || 0).toFixed(2));
  const ordersByStatus = {};
  for (const row of statusAgg) {
    ordersByStatus[row._id] = row.count;
  }

  return {
    totalOrders,
    totalRevenue,
    totalProducts,
    totalUsers,
    ordersByStatus,
    recentOrders,
  };
}

async function listUsers() {
  return User.find().sort({ createdAt: -1 });
}

module.exports = {
  getDashboardStats,
  listUsers,
};
