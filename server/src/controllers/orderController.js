const orderService = require('../services/orderService');

async function placeOrder(req, res, next) {
  try {
    const order = await orderService.placeOrder(req.user._id, req.body);
    res.status(201).json({
      success: true,
      message: 'Order placed successfully',
      data: { order },
    });
  } catch (err) {
    next(err);
  }
}

async function getMyOrders(req, res, next) {
  try {
    const orders = await orderService.getMyOrders(req.user._id);
    res.json({
      success: true,
      data: { orders },
    });
  } catch (err) {
    next(err);
  }
}

async function getOrderById(req, res, next) {
  try {
    const order = await orderService.getOrderById(req.params.id, req.user);
    res.json({
      success: true,
      data: { order },
    });
  } catch (err) {
    next(err);
  }
}

async function cancelOrder(req, res, next) {
  try {
    const order = await orderService.cancelOrder(req.params.id, req.user);
    res.json({
      success: true,
      message: 'Order cancelled successfully',
      data: { order },
    });
  } catch (err) {
    next(err);
  }
}

async function listAllOrders(req, res, next) {
  try {
    const result = await orderService.listAllOrders(req.query);
    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

async function updateOrderStatus(req, res, next) {
  try {
    const order = await orderService.updateOrderStatus(req.params.id, req.body.status);
    res.json({
      success: true,
      message: `Order status updated to ${order.status}`,
      data: { order },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  placeOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  listAllOrders,
  updateOrderStatus,
};
