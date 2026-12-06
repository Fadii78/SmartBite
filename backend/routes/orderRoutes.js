const express = require('express');
const { body } = require('express-validator');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { handleValidationErrors, validateObjectId } = require('../middleware/validateMiddleware');
const { ORDER_STATUSES } = require('../utils/orderPricing');

const router = express.Router();

router.post(
  '/',
  protect,
  [
    body('items').isArray({ min: 1 }).withMessage('Order must include at least one item'),
    body('deliveryAddress')
      .trim()
      .notEmpty()
      .withMessage('Delivery address is required')
      .isLength({ max: 300 }),
    body('phone')
      .trim()
      .notEmpty()
      .withMessage('Phone number is required')
      .isLength({ max: 30 }),
    body('customerName').optional().trim().isLength({ max: 80 }),
    body('notes').optional().trim().isLength({ max: 500 }),
    body('paymentMethod')
      .optional()
      .equals('Cash on Delivery')
      .withMessage('Only Cash on Delivery is supported'),
    handleValidationErrors,
  ],
  createOrder
);

router.get('/my-orders', protect, getMyOrders);
router.get('/', protect, authorize('admin'), getAllOrders);
router.get('/:id', protect, validateObjectId('id'), getOrderById);

router.put(
  '/:id/status',
  protect,
  authorize('admin'),
  validateObjectId('id'),
  [
    body('status')
      .trim()
      .isIn(ORDER_STATUSES)
      .withMessage(`Status must be one of: ${ORDER_STATUSES.join(', ')}`),
    handleValidationErrors,
  ],
  updateOrderStatus
);

module.exports = router;
