const AuthService = require('../services/AuthService');

exports.signup = async (req, res, next) => {
  try {
    const result = await AuthService.signup(req.body);
    res.status(201).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await AuthService.login(email, password);
    res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

exports.getProfile = async (req, res, next) => {
  try {
    const user = await AuthService.getProfile(req.user._id);
    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const user = await AuthService.updateProfile(req.user._id, req.body);
    res.status(200).json({
      success: true,
      data: user,
      message: 'Profile updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await AuthService.getAllUsers(req.query);
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    next(error);
  }
};

exports.deactivateUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const user = await AuthService.deactivateUser(userId);
    res.status(200).json({
      success: true,
      data: user,
      message: 'User deactivated successfully',
    });
  } catch (error) {
    next(error);
  }
};
