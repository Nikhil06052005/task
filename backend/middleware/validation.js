const { body, validationResult } = require('express-validator');

// Validation middleware wrapper
const handleValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({
        field: e.param,
        message: e.msg,
      })),
    });
  }
  next();
};

// Auth validations
exports.validateSignup = [
  body('name').trim().notEmpty().withMessage('Name is required').isLength({ min: 2 }),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  handleValidation,
];

exports.validateLogin = [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidation,
];

// Project validations
exports.validateProject = [
  body('name').trim().notEmpty().withMessage('Project name is required'),
  body('description').optional().trim(),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required'),
  body('priority').isIn(['low', 'medium', 'high', 'critical']).optional(),
  handleValidation,
];

// Task validations
exports.validateTask = [
  body('title').trim().notEmpty().withMessage('Task title is required'),
  body('description').optional().trim(),
  body('dueDate').isISO8601().withMessage('Valid due date is required'),
  body('priority').isIn(['low', 'medium', 'high', 'urgent']).optional(),
  body('estimatedHours').isNumeric().optional(),
  handleValidation,
];

// Update task status
exports.validateTaskStatus = [
  body('status')
    .isIn(['pending', 'in_progress', 'in_review', 'completed', 'blocked'])
    .withMessage('Invalid status'),
  handleValidation,
];

// Add member to project
exports.validateAddMember = [
  body('userId').notEmpty().withMessage('User ID is required'),
  body('role').isIn(['admin', 'member']).optional(),
  handleValidation,
];
