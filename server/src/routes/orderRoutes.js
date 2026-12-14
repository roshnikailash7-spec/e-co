const express = require('express');
const orderController = require('../controllers/orderController');
const { authenticate, authorizeRoles } = require('../middleware/auth');
const validate = require('../middleware/validate');
const {
  createOrderSchema,
  updateOrderStatusSchema,
  listAdminOrdersQuerySchema,
} = require('../validators/orderValidator');

const router = express.Router();

router.use(authenticate);

router.post('/', validate(createOrderSchema), orderController.placeOrder);
router.get('/my', orderController.getMyOrders);
router.get(
  '/',
  authorizeRoles('ADMIN'),
  validate(listAdminOrdersQuerySchema, 'query'),
  orderController.listAllOrders
);
router.get('/:id', orderController.getOrderById);
router.put('/:id/cancel', orderController.cancelOrder);
router.put(
  '/:id/status',
  authorizeRoles('ADMIN'),
  validate(updateOrderStatusSchema),
  orderController.updateOrderStatus
);

module.exports = router;
