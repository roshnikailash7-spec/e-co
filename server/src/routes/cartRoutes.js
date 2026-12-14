const express = require('express');
const cartController = require('../controllers/cartController');
const { authenticate } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  addToCartSchema,
  updateCartItemSchema,
  syncCartSchema,
} = require('../validators/cartValidator');

const router = express.Router();

router.use(authenticate);

router.get('/', cartController.getCart);
router.post('/', validate(addToCartSchema), cartController.addItem);
router.post('/sync', validate(syncCartSchema), cartController.syncCart);
router.put('/:productId', validate(updateCartItemSchema), cartController.updateItem);
router.delete('/:productId', cartController.removeItem);

module.exports = router;
