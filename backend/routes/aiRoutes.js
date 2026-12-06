const express = require('express');
const { body } = require('express-validator');
const rateLimit = require('express-rate-limit');
const {
  chat,
  recommendations,
  generateDescription,
  salesInsights,
  status,
} = require('../controllers/aiController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/validateMiddleware');

const router = express.Router();

const aiRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 25,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many SmartBite AI requests. Please wait a moment and try again.',
  },
});

router.post(
  '/chat',
  aiRateLimiter,
  [
    body('message')
      .trim()
      .notEmpty()
      .withMessage('Message cannot be empty')
      .isLength({ max: 1000 })
      .withMessage('Message cannot exceed 1000 characters'),
    body('history').optional().isArray(),
    handleValidationErrors,
  ],
  chat
);

router.post(
  '/recommendations',
  aiRateLimiter,
  [
    body('query')
      .trim()
      .notEmpty()
      .withMessage('Please enter what kind of food you are looking for')
      .isLength({ max: 500 }),
    body('maxPrice').optional({ nullable: true }).isFloat({ gt: 0 }),
    body('dietaryPreference').optional().trim().isLength({ max: 100 }),
    handleValidationErrors,
  ],
  recommendations
);

router.post(
  '/generate-description',
  protect,
  authorize('admin'),
  aiRateLimiter,
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Food name is required to generate a description')
      .isLength({ max: 100 }),
    handleValidationErrors,
  ],
  generateDescription
);

router.post('/sales-insights', protect, authorize('admin'), aiRateLimiter, salesInsights);
router.get('/status', protect, authorize('admin'), status);

module.exports = router;
