const cartService = require('../services/cartService');

async function getCart(req, res, next) {
  try {
    const cart = await cartService.getCart(req.user._id);
    res.json({ success: true, data: { cart } });
  } catch (err) {
    next(err);
  }
}

async function addItem(req, res, next) {
  try {
    const { productId, quantity } = req.body;
    const cart = await cartService.addItem(req.user._id, productId, quantity);
    res.status(200).json({
      success: true,
      message: 'Added to cart',
      data: { cart },
    });
  } catch (err) {
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const cart = await cartService.updateItemQuantity(
      req.user._id,
      req.params.productId,
      req.body.quantity
    );
    res.json({
      success: true,
      message: 'Cart updated',
      data: { cart },
    });
  } catch (err) {
    next(err);
  }
}

async function removeItem(req, res, next) {
  try {
    const cart = await cartService.removeItem(req.user._id, req.params.productId);
    res.json({
      success: true,
      message: 'Item removed from cart',
      data: { cart },
    });
  } catch (err) {
    next(err);
  }
}

async function syncCart(req, res, next) {
  try {
    const cart = await cartService.syncCart(req.user._id, req.body.items);
    res.json({
      success: true,
      message: 'Cart synced',
      data: { cart },
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getCart,
  addItem,
  updateItem,
  removeItem,
  syncCart,
};
