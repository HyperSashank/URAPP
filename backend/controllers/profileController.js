
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const formatProfile = (user) => ({
  id: user._id.toString(),
  fullName: user.fullName,
  username: user.username,
  email: user.email,
  photo: user.photo || '',
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt,
  loginCount: user.loginCount || 0
});

// GET /api/profile
const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User profile not found.'
      });
    }

    return res.status(200).json({
      success: true,
      data: formatProfile(user)
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/profile
const updateProfile = async (req, res, next) => {
  try {
    const { fullName, photo } = req.body || {};

    if (typeof fullName !== 'string' || !fullName.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Full name is required.'
      });
    }

    if (fullName.trim().length > 80) {
      return res.status(400).json({
        success: false,
        message: 'Full name cannot exceed 80 characters.'
      });
    }

    if (photo !== undefined && typeof photo !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Photo must be a valid URL or empty string.'
      });
    }

    if (photo && photo.length > 2048) {
      return res.status(400).json({
        success: false,
        message: 'Photo URL is too long.'
      });
    }

    await User.updateProfile(req.user.id, {
      fullName: fullName.trim(),
      ...(photo !== undefined ? { photo: photo.trim() } : {})
    });

    const updatedUser = await User.findById(req.user.id);

    return res.status(200).json({
      success: true,
      message: 'Profile updated successfully.',
      data: formatProfile(updatedUser)
    });
  } catch (error) {
    next(error);
  }
};

// PUT /api/profile/change-password
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body || {};

    if (
      typeof currentPassword !== 'string' ||
      typeof newPassword !== 'string' ||
      !currentPassword ||
      !newPassword
    ) {
      return res.status(400).json({
        success: false,
        message: 'Current password and new password are required.'
      });
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      return res.status(400).json({
        success: false,
        message: 'New password must be between 8 and 72 characters.'
      });
    }

    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect.'
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from the current password.'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await User.updatePassword(req.user.id, hashedPassword);

    return res.status(200).json({
      success: true,
      message: 'Password changed successfully. Please sign in again.'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword
};
