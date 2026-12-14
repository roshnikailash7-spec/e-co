const Product = require('../models/Product');
const AppError = require('../utils/AppError');

function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function listProducts(query) {
  const { search, category, minPrice, maxPrice, sort, page, limit } = query;

  const filter = {};
  if (search) {
    filter.name = { $regex: escapeRegex(search), $options: 'i' };
  }
  if (category && category.toLowerCase() !== 'all') {
    filter.category = { $regex: `^${escapeRegex(category)}$`, $options: 'i' };
  }
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }

  const sortMap = {
    newest: { createdAt: -1 },
    price_asc: { price: 1, createdAt: -1 },
    price_desc: { price: -1, createdAt: -1 },
  };
  const sortOrder = sortMap[sort] || sortMap.newest;
  const skip = (page - 1) * limit;

  const [products, total, categories] = await Promise.all([
    Product.find(filter).sort(sortOrder).skip(skip).limit(limit),
    Product.countDocuments(filter),
    Product.distinct('category'),
  ]);

  return {
    products,
    categories: categories.sort(),
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
}

async function getProductById(productId) {
  const product = await Product.findById(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  return product;
}

async function createProduct(payload) {
  if (!payload.imageUrl) {
    throw new AppError('Product image (file upload or imageUrl) is required.', 400);
  }
  const product = await Product.create(payload);
  return product;
}

async function updateProduct(productId, payload) {
  const product = await Product.findByIdAndUpdate(productId, payload, {
    new: true,
    runValidators: true,
  });
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  return product;
}

async function deleteProduct(productId) {
  const product = await Product.findByIdAndDelete(productId);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }
  return product;
}

module.exports = {
  listProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
};
