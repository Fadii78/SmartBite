const express = require('express');
const { body } = require('express-validator');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} = require('../controllers/categoryController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { handleValidationErrors, validateObjectId } = require('../middleware/validateMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

router.get('/', getCategories);

router.post(
  '/',
  protect,
  authorize('admin'),
  upload.single('imageFile'),
  [
    body('name')
      .trim()
      .notEmpty()
      .withMessage('Category name is required')
      .isLength({ min: 2, max: 50 }),
    body('description').optional().trim().isLength({ max: 300 }),
    handleValidationErrors,
  ],
  createCategory
);

router.put(
  '/:id',
  protect,
  authorize('admin'),
  validateObjectId('id'),
  upload.single('imageFile'),
  [
    body('name').optional().trim().isLength({ min: 2, max: 50 }),
    body('description').optional().trim().isLength({ max: 300 }),
    handleValidationErrors,
  ],
  updateCategory
);

router.delete('/:id', protect, authorize('admin'), validateObjectId('id'), deleteCategory);

module.exports = router;
