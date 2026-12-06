const express = require('express');
const { body } = require('express-validator');
const {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  deleteFood,
} = require('../controllers/foodController');
const { protect, optionalAuth, authorize } = require('../middleware/authMiddleware');
const { handleValidationErrors, validateObjectId } = require('../middleware/validateMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', optionalAuth, getFoods);
router.get('/:id', validateObjectId('id'), getFoodById);

router.post(
  '/',
  protect,
  authorize('admin'),
  upload.single('imageFile'),
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Food name is required')
      .isLength({ min: 2, max: 100 }),
    body('description')
      .trim()
      .notEmpty()
      .withMessage('Food description is required')
      .isLength({ max: 1000 }),
    body('price')
      .notEmpty()
      .withMessage('Price is required')
      .isFloat({ gt: 0 })
      .withMessage('Price must be greater than 0'),
    body('category').notEmpty().withMessage('Category is required'),
    handleValidationErrors,
  ],
  createFood
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  validateObjectId('id'),
  upload.single('imageFile'),
  [
    body('name').optional().trim().isLength({ min: 2, max: 100 }),
    body('description').optional().trim().isLength({ min: 1, max: 1000 }),
    body('price').optional().isFloat({ gt: 0 }).withMessage('Price must be greater than 0'),
    handleValidationErrors,
  ],
  updateFood
);

router.delete('/:id', protect, authorize('admin'), validateObjectId('id'), deleteFood);

module.exports = router;
