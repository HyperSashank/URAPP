
const generateToken = require('../utils/generateToken');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
// const nodemailer = require('nodemailer');

const User = require('../models/User');
const { getDB } = require('../config/database');

const OTP_EXPIRY_MINUTES = 10;
const MAX_OTP_ATTEMPTS = 5;

// const transporter = nodemailer.createTransport({
//   host: process.env.EMAIL_HOST || 'smtp.gmail.com',
//   port: Number(process.env.EMAIL_PORT || 587),
//   secure: Number(process.env.EMAIL_PORT || 587) === 465,
//   auth: {
//     user: process.env.EMAIL_USER,
//     pass: process.env.EMAIL_PASS
//   }
// });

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

function generateOTP() {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashOTP(otp) {
  return crypto.createHash('sha256').update(String(otp)).digest('hex');
}

function otpMatches(enteredOTP, storedHash) {
  const suppliedHash = hashOTP(enteredOTP);

  return crypto.timingSafeEqual(
    Buffer.from(suppliedHash, 'hex'),
    Buffer.from(storedHash, 'hex')
  );
}

async function sendOTPEmail({ email, otp, subject, purpose }) {
  const apiKey = process.env.MAILJET_API_KEY;
  const secretKey = process.env.MAILJET_SECRET_KEY;
  const senderEmail = process.env.MAILJET_SENDER_EMAIL;

  if (!apiKey || !secretKey || !senderEmail) {
    throw new Error('Mailjet environment variables are missing');
  }

  const emailPayload = {
    Messages: [
      {
        From: {
          Email: senderEmail,
          Name: 'URAPP'
        },
        To: [
          {
            Email: email
          }
        ],
        Subject: subject,
        TextPart: `Your URAPP ${purpose} verification code is ${otp}.

This code expires in ${OTP_EXPIRY_MINUTES} minutes.

Do not share this code with anyone.`
      }
    ]
  };

  const credentials = Buffer.from(
    `${apiKey}:${secretKey}`
  ).toString('base64');

  const response = await fetch(
    'https://api.mailjet.com/v3.1/send',
    {
      method: 'POST',
      headers: {
        Authorization: `Basic ${credentials}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(emailPayload)
    }
  );

  const result = await response.json();

  if (!response.ok) {
    console.error('Mailjet API error:', result);
    throw new Error('Failed to send OTP email through Mailjet');
  }

  console.log('Mailjet email sent successfully:', result);

  return result;
}

// REGISTER: SEND OTP, DO NOT CREATE USER YET
exports.register = async (req, res) => {
  try {
    const { fullName, username, email, password } = req.body;

    if (
      !fullName?.trim() ||
      !username?.trim() ||
      !email?.trim() ||
      !password
    ) {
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
        message: 'Username must be 3-20 characters and contain only letters, numbers or underscores'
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

    const existingUsername = await User.findByUsername(normalizedUsername);
    const existingEmail = await User.findByEmail(normalizedEmail);

    if (existingUsername || existingEmail) {
      return res.status(409).json({
        success: false,
        message: 'Username or email already exists'
      });
    }

    const db = getDB();
    const signupCollection = db.collection('SignupVerificationOTPs');

    // Remove any previous pending signup for this email.
    await signupCollection.deleteMany({
      email: normalizedEmail
    });

    const otp = generateOTP();
    const now = new Date();

    // Hash the password before storing it in the pending signup record.
    const hashedPassword = await bcrypt.hash(password, 12);

    await signupCollection.insertOne({
      fullName: fullName.trim(),
      username: normalizedUsername,
      email: normalizedEmail,
      password: hashedPassword,
      otpHash: hashOTP(otp),
      attempts: 0,
      createdAt: now,
      expiresAt: new Date(
        now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000
      )
    });

    try {
      await sendOTPEmail({
        email: normalizedEmail,
        otp,
        subject: 'URAPP - Verify Your Email',
        purpose: 'signup'
      });
    } catch (emailError) {
      await signupCollection.deleteMany({
        email: normalizedEmail
      });

      throw emailError;
    }

    return res.status(200).json({
      success: true,
      verificationRequired: true,
      message: 'Verification OTP sent to your email'
    });

  } catch (error) {
    console.error('Registration error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to start registration. Please try again.'
    });
  }
};

// VERIFY SIGNUP OTP AND CREATE ACCOUNT
exports.verifyRegistration = async (req, res) => {
  try {
    const email = req.body.email?.trim().toLowerCase();
    const otp = String(req.body.otp || '');

    if (!email || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({
        success: false,
        message: 'Valid email and six-digit OTP are required'
      });
    }

    const db = getDB();
    const signupCollection = db.collection('SignupVerificationOTPs');

    const pendingSignup = await signupCollection.findOne({
      email,
      expiresAt: { $gt: new Date() }
    });

    if (
      !pendingSignup ||
      pendingSignup.attempts >= MAX_OTP_ATTEMPTS
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code. Please register again.'
      });
    }

    if (!otpMatches(otp, pendingSignup.otpHash)) {
      await signupCollection.updateOne(
        { _id: pendingSignup._id },
        { $inc: { attempts: 1 } }
      );

      return res.status(400).json({
        success: false,
        message: 'Incorrect OTP'
      });
    }

    // Recheck uniqueness immediately before creating the account.
    const existingUsername = await User.findByUsername(
      pendingSignup.username
    );

    const existingEmail = await User.findByEmail(
      pendingSignup.email
    );

    if (existingUsername || existingEmail) {
      await signupCollection.deleteOne({
        _id: pendingSignup._id
      });

      return res.status(409).json({
        success: false,
        message: 'Username or email already exists'
      });
    }

    const user = await User.create({
      fullName: pendingSignup.fullName,
      username: pendingSignup.username,
      email: pendingSignup.email,
      password: pendingSignup.password
    });

    // OTP is single-use.
    await signupCollection.deleteOne({
      _id: pendingSignup._id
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
      message: 'Email verified and account created successfully',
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

    console.error('Registration verification error:', error);

    return res.status(500).json({
      success: false,
      message: 'Unable to verify registration'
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

// FORGOT PASSWORD: SEND OTP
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

    // Do not reveal whether the account exists.
    if (!user || !user.isActive) {
      return res.json({
        success: true,
        message: 'If the account exists, a reset code will be sent.'
      });
    }

    const db = getDB();
    const otpCollection = db.collection('PasswordResetOTPs');

    const otp = generateOTP();
    const now = new Date();

    await otpCollection.deleteMany({
      userId: user._id
    });

    await otpCollection.insertOne({
      userId: user._id,
      otpHash: hashOTP(otp),
      attempts: 0,
      createdAt: now,
      expiresAt: new Date(
        now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000
      )
    });

    try {
      await sendOTPEmail({
        email: user.email,
        otp,
        subject: 'URAPP - Password Reset',
        purpose: 'password reset'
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

// RESET PASSWORD: VERIFY OTP AND UPDATE PASSWORD
exports.resetPassword = async (req, res) => {
  try {
    const { otp, newPassword } = req.body;
    const email = req.body.email?.trim().toLowerCase();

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

    const user = await User.findByEmail(email);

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

    if (
      !resetRecord ||
      resetRecord.attempts >= MAX_OTP_ATTEMPTS
    ) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired reset code'
      });
    }

    if (!otpMatches(otp, resetRecord.otpHash)) {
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

    // OTP cannot be reused.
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
