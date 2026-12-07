const generateToken = require('../utils/generateToken');
const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const nodemailer = require('nodemailer');

const User = require('../models/User');
const { getDB } = require('../config/database');

// Email configuration
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: Number(process.env.EMAIL_PORT || 587),
  secure: Number(process.env.EMAIL_PORT) === 465,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// // Generate JWT
// const generateToken = (userId) => {
//   return jwt.sign(
//     { userId },
//     process.env.JWT_SECRET,
//     { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
//   );
// };

// Return safe user information
const formatUser = (user) => ({
  id: user._id.toString(),
  fullName: user.fullName,
  username: user.username,
  email: user.email,
  photo: user.photo || '',
  createdAt: user.createdAt,
  lastLoginAt: user.lastLoginAt,
  loginCount: user.loginCount || 0
});

// REGISTER
exports.register = async (req, res) => {
  try {
    const { fullName, username, email, password } = req.body;

    if (!fullName?.trim() || !username?.trim() ||
        !email?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required'
      });
    }

    const normalizedUsername = username.trim().toLowerCase();
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[a-z0-9_]{3,20}$/.test(normalizedUsername)) {
      return res.status(400).json({
        success: false,
        message: 'Username must be 3-20 characters'
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address'
      });
    }

    if (password.length < 8 || password.length > 72) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 8 and 72 characters'
      });
    }

    const existingUsername = await User.findByUsername(
      normalizedUsername
    );

    const existingEmail = await User.findByEmail(
      normalizedEmail
    );

    if (existingUsername || existingEmail) {
      return res.status(409).json({
        success: false,
        message: 'Username or email already exists'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      fullName: fullName.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword
    });

    await User.updateLastLogin(
      user._id.toString(),
      req.headers['user-agent']
    );

    const updatedUser = await User.findById(
      user._id.toString()
    );

    const token = generateToken(user._id.toString());

    return res.status(201).json({
      success: true,
      message: 'Account created successfully',
      token,
      user: formatUser(updatedUser)
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'Username or email already exists'
      });
    }

    console.error('Registration error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to create account'
    });
  }
};

// LOGIN
exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier?.trim() || !password) {
      return res.status(400).json({
        success: false,
        message: 'Username/email and password are required'
      });
    }

    const user = await User.findByIdentifier(identifier);

    if (!user || !user.isActive) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username/email or password'
      });
    }

    const passwordMatch = await bcrypt.compare(
      password,
      user.password
    );

    if (!passwordMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid username/email or password'
      });
    }

    await User.updateLastLogin(
      user._id.toString(),
      req.headers['user-agent']
    );

    const updatedUser = await User.findById(
      user._id.toString()
    );

    const token = generateToken(user._id.toString());

    return res.json({
      success: true,
      message: 'Login successful',
      token,
      user: formatUser(updatedUser)
    });

  } catch (error) {
    console.error('Login error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to login'
    });
  }
};

// GET CURRENT USER
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user || !user.isActive) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    return res.json({
      success: true,
      user: formatUser(user)
    });

  } catch (error) {
    console.error('Get profile error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to fetch profile'
    });
  }
};

// FORGOT PASSWORD
exports.forgotPassword = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();

    if (!email) {
      return res.status(400).json({
        success: false,
        message: 'Email is required'
      });
    }

    const user = await User.findByEmail(email);

    // Do not disclose whether an email is registered.
    if (!user || !user.isActive) {
      return res.json({
        success: true,
        message: 'If the account exists, a reset code will be sent.'
      });
    }

    const db = getDB();
    const otpCollection = db.collection('PasswordResetOTPs');

    const otp = crypto.randomInt(100000, 1000000).toString();

    const otpHash = crypto
      .createHash('sha256')
      .update(otp)
      .digest('hex');

    const now = new Date();

    await otpCollection.deleteMany({
      userId: user._id
    });

    await otpCollection.insertOne({
      userId: user._id,
      otpHash,
      attempts: 0,
      createdAt: now,
      expiresAt: new Date(now.getTime() + 10 * 60 * 1000)
    });

    try {
      await transporter.sendMail({
        from: process.env.EMAIL_FROM || process.env.EMAIL_USER,
        to: user.email,
        subject: 'URAPP - Password Reset',
        text: `Your URAPP password reset code is ${otp}. It expires in 10 minutes. Do not share this code.`
      });

    } catch (emailError) {
      await otpCollection.deleteMany({
        userId: user._id
      });

      throw emailError;
    }

    return res.json({
      success: true,
      message: 'If the account exists, a reset code will be sent.'
    });

  } catch (error) {
    console.error('Forgot password error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to process password reset'
    });
  }
};

// RESET PASSWORD
exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: 'Email, OTP and new password are required'
      });
    }

    if (!/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: 'Enter a valid six-digit OTP'
      });
    }

    if (newPassword.length < 8 || newPassword.length > 72) {
      return res.status(400).json({
        success: false,
        message: 'Password must be between 8 and 72 characters'
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findByEmail(normalizedEmail);

    if (!user || !user.isActive) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset code'
      });
    }

    const db = getDB();
    const otpCollection = db.collection('PasswordResetOTPs');

    const resetRecord = await otpCollection.findOne({
      userId: user._id,
      expiresAt: { $gt: new Date() }
    });

    if (!resetRecord || resetRecord.attempts >= 5) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset code'
      });
    }

    const suppliedHash = crypto
      .createHash('sha256')
      .update(String(otp))
      .digest('hex');

    const matches = crypto.timingSafeEqual(
      Buffer.from(suppliedHash, 'hex'),
      Buffer.from(resetRecord.otpHash, 'hex')
    );

    if (!matches) {
      await otpCollection.updateOne(
        { _id: resetRecord._id },
        { $inc: { attempts: 1 } }
      );

      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset code'
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 12);

    await User.updatePassword(
      user._id.toString(),
      hashedPassword
    );

    await otpCollection.deleteMany({
      userId: user._id
    });

    return res.json({
      success: true,
      message: 'Password reset successfully. Please login again.'
    });

  } catch (error) {
    console.error('Reset password error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to reset password'
    });
  }
};
    