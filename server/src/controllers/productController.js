const productService = require('../services/productService');

function resolveImageUrl(req) {
  if (req.file) {
    return `/uploads/${req.file.filename}`;
  }
  return req.body.imageUrl;
}

async function listProducts(req, res, next) {
  try {
    const result = await productService.listProducts(req.query);
    res.json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

async function getProduct(req, res, next) {
  try {
    const product = await productService.getProductById(req.params.id);
    res.json({
      success: true,
      data: { product },
    });
  } catch (err) {
    next(err);
  }
}

async function createProduct(req, res, next) {
  try {
    const imageUrl = resolveImageUrl(req);
    const product = await productService.createProduct({
      ...req.body,
      imageUrl,
    });
    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: { product },
    });
  } catch (err) {
    next(err);
  }
}

async function updateProduct(req, res, next) {
  try {
    const payload = { ...req.body };
    const uploadedOrUrl = resolveImageUrl(req);
    if (uploadedOrUrl) {
      payload.imageUrl = uploadedOrUrl;
    }
    const product = await productService.updateProduct(req.params.id, payload);
    res.json({
      success: true,
      message: 'Product updated successfully',
      data: { product },
    });
  } catch (err) {
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    await productService.deleteProduct(req.params.id);
    res.json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
};
