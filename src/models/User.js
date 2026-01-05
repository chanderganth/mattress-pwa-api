import mongoose from 'mongoose';

const UserSchema = new mongoose.Schema({
  uid: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true, index: true },
  displayName: { type: String },
  phone: { type: String },
  password: { type: String },
  role: { type: String, enum: ['CUSTOMER', 'ADMIN', 'VIP', 'RETAILER'], default: 'CUSTOMER' },
  isVIP: { type: Boolean, default: false },
  
  // Email Verification Fields
  isVerified: { type: Boolean, default: false },
  otp: { type: String },
  otpExpiry: { type: Date },
  otpAttempts: { type: Number, default: 0 },
  lastOtpSent: { type: Date },
  
  createdAt: { type: Date, default: Date.now }
});

// Index for OTP expiry cleanup
UserSchema.index({ otpExpiry: 1 }, { expireAfterSeconds: 0 });

export default mongoose.model('User', UserSchema);
