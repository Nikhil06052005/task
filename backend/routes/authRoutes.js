const express = require('express');
const authController = require('../controllers/authController');
const { authenticate, authorize } = require('../middleware/auth');
const { validateSignup, validateLogin } = require('../middleware/validation');

const router = express.Router();

// Public routes
router.post('/signup', validateSignup, authController.signup);
router.post('/login', validateLogin, authController.login);

// Protected routes
router.get('/profile', authenticate, authController.getProfile);
router.put('/profile', authenticate, authController.updateProfile);

// Admin routes
router.get('/users', authenticate, authorize(['admin']), authController.getAllUsers);
router.post('/users/:userId/deactivate', authenticate, authorize(['admin']), authController.deactivateUser);

module.exports = router;
