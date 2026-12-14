const express = require('express');
const productController = require('../controllers/productController');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const { uploadProductImage } = require('../middleware/upload');
const validate = require('../middleware/validate');
const {
  createProductSchema,
  updateProductSchema,
  listProductsQuerySchema,
} = require('../validators/productValidator');

const router = express.Router();

router.get('/', validate(listProductsQuerySchema, 'query'), productController.listProducts);
router.get('/:id', productController.getProduct);

router.post(
  '/',
  authenticate,
  authorizeRoles('ADMIN'),
  uploadProductImage.single('image'),
  validate(createProductSchema),
  productController.createProduct
);

router.put(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  uploadProductImage.single('image'),
  validate(updateProductSchema),
  productController.updateProduct
);

router.delete(
  '/:id',
  authenticate,
  authorizeRoles('ADMIN'),
  productController.deleteProduct
);

module.exports = router;
