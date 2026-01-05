import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { generateOTP, hashOTP, verifyOTPHash, getOTPExpiry, isOTPExpired, canResendOTP, getRemainingCooldown } from '../utils/otp.js';
import { sendOTPEmail, sendWelcomeEmail } from '../utils/email.js';

const JWT_SECRET = process.env.JWT_SECRET || 'mattress-pwa-secret-key-2024';
const MAX_OTP_ATTEMPTS = 5;

// Generate JWT token
function generateToken(user) {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// Register new user - Step 1: Create user and send OTP
export async function register(req, res, next) {
  try {
    const { name, email, password, phone } = req.body;

    // Validate inputs
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Name, email, and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      if (existingUser.isVerified) {
        return res.status(400).json({ error: 'Email already registered. Please login.' });
      }
      // User exists but not verified - allow re-registration
      // Update user data and send new OTP
      const hashedPassword = await bcrypt.hash(password, 12);
      const otp = generateOTP();
      const hashedOTP = hashOTP(otp);

      existingUser.displayName = name;
      existingUser.phone = phone;
      existingUser.password = hashedPassword;
      existingUser.otp = hashedOTP;
      existingUser.otpExpiry = getOTPExpiry(5);
      existingUser.otpAttempts = 0;
      existingUser.lastOtpSent = new Date();
      await existingUser.save();

      // Send OTP email
      await sendOTPEmail(email, otp, name);

      return res.status(200).json({
        message: 'Verification code sent to your email',
        email: email,
        requiresVerification: true
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 12);

    // Generate OTP
    const otp = generateOTP();
    const hashedOTP = hashOTP(otp);

    // Create user (unverified)
    const user = await User.create({
      uid: 'local-' + Date.now(),
      email: email.toLowerCase(),
      displayName: name,
      phone,
      password: hashedPassword,
      role: 'CUSTOMER',
      isVIP: false,
      isVerified: false,
      otp: hashedOTP,
      otpExpiry: getOTPExpiry(5),
      otpAttempts: 0,
      lastOtpSent: new Date()
    });

    // Send OTP email
    await sendOTPEmail(email, otp, name);

    res.status(201).json({
      message: 'Registration successful! Please verify your email.',
      email: user.email,
      requiresVerification: true
    });
  } catch (err) {
    console.error('Registration error:', err);
    next(err);
  }
}

// Verify OTP - Step 2: Complete registration
export async function verifyOTP(req, res, next) {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ error: 'User not found. Please register first.' });
    }

    if (user.isVerified) {
      return res.status(400).json({ error: 'Email already verified. Please login.' });
    }

    // Check OTP attempts
    if (user.otpAttempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        error: 'Too many failed attempts. Please request a new OTP.',
        canResend: true
      });
    }

    // Check if OTP expired
    if (!user.otp || isOTPExpired(user.otpExpiry)) {
      return res.status(400).json({
        error: 'OTP has expired. Please request a new one.',
        expired: true,
        canResend: true
      });
    }

    // Verify OTP
    const isValid = verifyOTPHash(otp.trim(), user.otp);
    if (!isValid) {
      user.otpAttempts += 1;
      await user.save();
      const remainingAttempts = MAX_OTP_ATTEMPTS - user.otpAttempts;
      return res.status(400).json({
        error: `Invalid OTP. ${remainingAttempts} attempts remaining.`,
        remainingAttempts
      });
    }

    // OTP is valid - verify user
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    user.otpAttempts = 0;
    await user.save();

    // Send welcome email (non-blocking)
    sendWelcomeEmail(user.email, user.displayName).catch(console.error);

    // Generate token
    const token = generateToken(user);

    res.json({
      message: 'Email verified successfully!',
      id: user._id,
      name: user.displayName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isVIP: user.isVIP,
      isVerified: true,
      token
    });
  } catch (err) {
    console.error('OTP verification error:', err);
    next(err);
  }
}

// Resend OTP
export async function resendOTP(req, res, next) {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(404).json({ error: 'User not found. Please register first.' });
    }

    if (user.isVerified) {
      return res.status(400).json({ error: 'Email already verified. Please login.' });
    }

    // Rate limiting - 1 minute cooldown
    if (!canResendOTP(user.lastOtpSent, 1)) {
      const remaining = getRemainingCooldown(user.lastOtpSent, 1);
      return res.status(429).json({
        error: `Please wait ${remaining} seconds before requesting a new OTP.`,
        cooldownSeconds: remaining
      });
    }

    // Generate new OTP
    const otp = generateOTP();
    const hashedOTP = hashOTP(otp);

    user.otp = hashedOTP;
    user.otpExpiry = getOTPExpiry(5);
    user.otpAttempts = 0;
    user.lastOtpSent = new Date();
    await user.save();

    // Send OTP email
    await sendOTPEmail(email, otp, user.displayName);

    res.json({
      message: 'New verification code sent to your email',
      email: user.email
    });
  } catch (err) {
    console.error('Resend OTP error:', err);
    next(err);
  }
}

// Login user - Skip verification for ADMIN and RETAILER roles
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Check if user is verified - skip for ADMIN and RETAILER
    if (!user.isVerified && user.role === 'CUSTOMER') {
      return res.status(403).json({
        error: 'Please verify your email before logging in.',
        requiresVerification: true,
        email: user.email
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token
    const token = generateToken(user);

    res.json({
      id: user._id,
      name: user.displayName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isVIP: user.isVIP,
      isVerified: true,
      token
    });
  } catch (err) {
    next(err);
  }
}

// Get current user profile
export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user.dbId || req.user.id).select('-password -otp -otpExpiry');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({
      id: user._id,
      name: user.displayName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isVIP: user.isVIP,
      isVerified: user.isVerified
    });
  } catch (err) {
    next(err);
  }
}

// Update user profile
export async function updateProfile(req, res, next) {
  try {
    const { name, phone, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.dbId || req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update basic info
    if (name) user.displayName = name;
    if (phone) user.phone = phone;

    // Update password if provided
    if (currentPassword && newPassword) {
      const isMatch = await bcrypt.compare(currentPassword, user.password);
      if (!isMatch) {
        return res.status(400).json({ error: 'Current password is incorrect' });
      }
      if (newPassword.length < 6) {
        return res.status(400).json({ error: 'New password must be at least 6 characters' });
      }
      user.password = await bcrypt.hash(newPassword, 12);
    }

    await user.save();

    res.json({
      id: user._id,
      name: user.displayName,
      email: user.email,
      phone: user.phone,
      role: user.role,
      isVIP: user.isVIP,
      isVerified: user.isVerified
    });
  } catch (err) {
    next(err);
  }
}

// Verify JWT token middleware
export function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

    if (!token) {
      return res.status(401).json({ error: 'No token provided' });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}
