const Cart = require('../models/Cart');
const Product = require('../models/Product');
const AppError = require('../utils/AppError');

function formatCart(cartDoc) {
  if (!cartDoc) {
    return { items: [], totalItems: 0, totalAmount: 0 };
  }

  const validItems = cartDoc.items.filter((item) => item.product && typeof item.product === 'object');

  let totalItems = 0;
  let totalAmount = 0;

  const formattedItems = validItems.map((item) => {
    const product = item.product;
    const lineTotal = Number((product.price * item.quantity).toFixed(2));
    totalItems += item.quantity;
    totalAmount += lineTotal;

    return {
      product: {
        _id: product._id,
        name: product.name,
        price: product.price,
        category: product.category,
        imageUrl: product.imageUrl,
        stock: product.stock,
      },
      quantity: item.quantity,
      lineTotal,
    };
  });

  return {
    items: formattedItems,
    totalItems,
    totalAmount: Number(totalAmount.toFixed(2)),
  };
}

async function getCart(userId) {
  let cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  } else {
    const originalLen = cart.items.length;
    cart.items = cart.items.filter((item) => Boolean(item.product));
    if (cart.items.length !== originalLen) {
      await cart.save();
    }
  }
  return formatCart(cart);
}

async function addItem(userId, productId, quantity) {
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  if (product.stock <= 0) {
    throw new AppError('Product is out of stock.', 400);
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
  }

  const existing = cart.items.find((item) => item.product.toString() === productId);
  const nextQuantity = existing ? existing.quantity + quantity : quantity;

  if (nextQuantity > product.stock) {
    throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
  }

  if (existing) {
    existing.quantity = nextQuantity;
  } else {
    cart.items.push({ product: product._id, quantity: nextQuantity });
  }

  await cart.save();
  await cart.populate('items.product');
  return formatCart(cart);
}

async function updateItemQuantity(userId, productId, quantity) {
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  if (product.stock <= 0) {
    throw new AppError('Product is out of stock.', 400);
  }
  if (quantity > product.stock) {
    throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
  }

  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw new AppError('Cart not found.', 404);
  }

  const existing = cart.items.find((item) => item.product.toString() === productId);
  if (!existing) {
    throw new AppError('Item not found in cart.', 404);
  }

  existing.quantity = quantity;
  await cart.save();
  await cart.populate('items.product');
  return formatCart(cart);
}

async function removeItem(userId, productId) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    return formatCart(null);
  }

  cart.items = cart.items.filter((item) => item.product.toString() !== productId);
  await cart.save();
  await cart.populate('items.product');
  return formatCart(cart);
}

async function syncCart(userId, incomingItems) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = new Cart({ user: userId, items: [] });
  }

  for (const incoming of incomingItems) {
    const product = await Product.findById(incoming.productId);
    if (!product || product.stock <= 0) continue;

    const existing = cart.items.find((item) => item.product.toString() === incoming.productId);
    const desired = existing ? Math.max(existing.quantity, incoming.quantity) : incoming.quantity;
    const clamped = Math.min(desired, product.stock);

    if (existing) {
      existing.quantity = clamped;
    } else if (clamped >= 1) {
      cart.items.push({ product: product._id, quantity: clamped });
    }
  }

  await cart.save();
  await cart.populate('items.product');
  return formatCart(cart);
}

module.exports = {
  getCart,
  addItem,
  updateItemQuantity,
  removeItem,
  syncCart,
};
