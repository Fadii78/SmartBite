const express = require('express');
const {
  getOverview,
  getRevenue,
  getPopularProducts,
  getOrderStatus,
} = require('../controllers/analyticsController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorize('admin'));

router.get('/overview', getOverview);
router.get('/revenue', getRevenue);
router.get('/popular-products', getPopularProducts);
router.get('/order-status', getOrderStatus);

module.exports = router;
