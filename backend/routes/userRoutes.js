const express = require('express');
const { body } = require('express-validator');
const {
  getCustomers,
  getUserById,
  updateProfile,
  changePassword,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');
const { handleValidationErrors, validateObjectId } = require('../middleware/validateMiddleware');

const router = express.Router();

router.put(
  '/profile',
  protect,
  [
    body('fullName')
      .optional()
      .trim()
      .isLength({ min: 2, max: 80 })
      .withMessage('Full name must be between 2 and 80 characters'),
    body('phone')
      .optional()
      .trim()
      .isLength({ max: 30 })
      .withMessage('Phone number cannot exceed 30 characters'),
    body('address')
      .optional()
      .trim()
      .isLength({ max: 300 })
      .withMessage('Address cannot exceed 300 characters'),
    handleValidationErrors,
  ],
  updateProfile
);

router.put(
  '/change-password',
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword')
      .isLength({ min: 6 })
      .withMessage('New password must be at least 6 characters long'),
    handleValidationErrors,
  ],
  changePassword
);

router.get('/', protect, authorize('admin'), getCustomers);
router.get('/:id', protect, authorize('admin'), validateObjectId('id'), getUserById);

module.exports = router;
