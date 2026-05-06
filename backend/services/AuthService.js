const jwt = require('jsonwebtoken');
const User = require('../models/User');

class AuthService {
  // Generate JWT token
  static generateToken(userId) {
    return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRY,
    });
  }

  // User signup
  static async signup(userData) {
    const { name, email, password } = userData;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      const error = new Error('Email already registered');
      error.statusCode = 400;
      throw error;
    }

    const user = new User({
      name,
      email,
      password,
      role: 'member',
    });

    await user.save();

    const token = this.generateToken(user._id);
    return {
      user: user.toJSON(),
      token,
      message: 'User registered successfully',
    };
  }

  // User login
  static async login(email, password) {
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    if (!user.isActive) {
      const error = new Error('User account is inactive');
      error.statusCode = 403;
      throw error;
    }

    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const token = this.generateToken(user._id);
    return {
      user: user.toJSON(),
      token,
      message: 'Login successful',
    };
  }

  // Get user profile
  static async getProfile(userId) {
    const user = await User.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  // Update user profile
  static async updateProfile(userId, updateData) {
    const { name, department, avatar } = updateData;

    const user = await User.findByIdAndUpdate(
      userId,
      {
        ...(name && { name }),
        ...(department && { department }),
        ...(avatar && { avatar }),
      },
      { new: true, runValidators: true }
    );

    return user;
  }

  // Get all team members (for admin)
  static async getAllUsers(filters = {}) {
    const query = { isActive: true };

    if (filters.department) {
      query.department = filters.department;
    }

    if (filters.role) {
      query.role = filters.role;
    }

    return await User.find(query).select('-password').sort({ createdAt: -1 });
  }

  // Deactivate user (admin only)
  static async deactivateUser(userId) {
    const user = await User.findByIdAndUpdate(userId, { isActive: false }, { new: true });
    return user;
  }
}

module.exports = AuthService;
