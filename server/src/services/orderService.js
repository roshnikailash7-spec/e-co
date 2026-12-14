const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { isReplicaSet } = require('../config/db');
const AppError = require('../utils/AppError');

const ALLOWED_TRANSITIONS = {
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['SHIPPED', 'CANCELLED'],
  SHIPPED: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

async function restoreProductStock(items, session = null) {
  for (const item of items) {
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: item.quantity } },
      session ? { session } : {}
    );
  }
}

async function buildOrderItemsAndDeductStock(cartItems, session = null) {
  const deducted = [];
  const orderItems = [];
  let totalAmount = 0;

  try {
    for (const cartItem of cartItems) {
      const productId = cartItem.product._id || cartItem.product;
      const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: cartItem.quantity } },
        { $inc: { stock: -cartItem.quantity } },
        { new: true, ...(session ? { session } : {}) }
      );

      if (!product) {
        const existing = await Product.findById(productId, null, session ? { session } : {});
        if (!existing) {
          throw new AppError('One of the products in your cart no longer exists.', 400);
        }
        throw new AppError(
          `Insufficient stock for "${existing.name}". Available: ${existing.stock}.`,
          400
        );
      }

      deducted.push({ product: product._id, quantity: cartItem.quantity });
      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: cartItem.quantity,
      });
      totalAmount += product.price * cartItem.quantity;
    }

    return {
      orderItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      deducted,
    };
  } catch (err) {
    if (!session && deducted.length > 0) {
      await restoreProductStock(deducted);
    }
    throw err;
  }
}

async function placeOrder(userId, { shippingAddress, paymentMethod }) {
  if (isReplicaSet()) {
    const session = await mongoose.startSession();
    try {
      let createdOrder;
      await session.withTransaction(async () => {
        const cart = await Cart.findOne({ user: userId }).session(session);
        if (!cart || cart.items.length === 0) {
          throw new AppError('Your cart is empty.', 400);
        }

        const { orderItems, totalAmount } = await buildOrderItemsAndDeductStock(cart.items, session);
        const [order] = await Order.create(
          [
            {
              user: userId,
              items: orderItems,
              shippingAddress,
              paymentMethod,
              paymentStatus: paymentMethod === 'ONLINE' ? 'PAID' : 'PENDING',
              totalAmount,
              status: 'PLACED',
              statusHistory: [{ status: 'PLACED', timestamp: new Date() }],
            },
          ],
          { session }
        );

        cart.items = [];
        await cart.save({ session });
        createdOrder = order;
      });
      return createdOrder;
    } finally {
      await session.endSession();
    }
  }

  // Sequential atomic conditional updates with rollback for standalone MongoDB
  const cart = await Cart.findOne({ user: userId });
  if (!cart || cart.items.length === 0) {
    throw new AppError('Your cart is empty.', 400);
  }

  const { orderItems, totalAmount, deducted } = await buildOrderItemsAndDeductStock(cart.items);
  try {
    const order = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress,
      paymentMethod,
      paymentStatus: paymentMethod === 'ONLINE' ? 'PAID' : 'PENDING',
      totalAmount,
      status: 'PLACED',
      statusHistory: [{ status: 'PLACED', timestamp: new Date() }],
    });

    cart.items = [];
    await cart.save();
    return order;
  } catch (err) {
    await restoreProductStock(deducted);
    throw err;
  }
}

async function getMyOrders(userId) {
  return Order.find({ user: userId }).sort({ createdAt: -1 });
}

async function getOrderById(orderId, requester) {
  const order = await Order.findById(orderId).populate('user', 'name email role');
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isOwner = order.user && order.user._id.toString() === requester._id.toString();
  if (!isOwner && requester.role !== 'ADMIN') {
    throw new AppError('Forbidden: you do not have access to this order.', 403);
  }

  return order;
}

async function cancelOrder(orderId, requester) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isOwner = order.user.toString() === requester._id.toString();
  if (!isOwner && requester.role !== 'ADMIN') {
    throw new AppError('Forbidden: you cannot cancel this order.', 403);
  }

  if (order.status !== 'PLACED') {
    throw new AppError('Orders can only be cancelled while status is PLACED.', 400);
  }

  await restoreProductStock(order.items);
  order.status = 'CANCELLED';
  order.statusHistory.push({ status: 'CANCELLED', timestamp: new Date() });
  await order.save();
  return order;
}

async function listAllOrders({ status, page = 1, limit = 20 }) {
  const filter = {};
  if (status) {
    filter.status = status;
  }

  const skip = (page - 1) * limit;
  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate('user', 'name email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function updateOrderStatus(orderId, nextStatus) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const allowed = ALLOWED_TRANSITIONS[order.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw new AppError(
      `Cannot transition order from ${order.status} to ${nextStatus}.`,
      400
    );
  }

  if (nextStatus === 'CANCELLED') {
    await restoreProductStock(order.items);
  }

  order.status = nextStatus;
  if (nextStatus === 'DELIVERED') {
    order.paymentStatus = 'PAID';
  }
  order.statusHistory.push({ status: nextStatus, timestamp: new Date() });
  await order.save();
  await order.populate('user', 'name email');
  return order;
}

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  listAllOrders,
  updateOrderStatus,
};
