import crypto from 'crypto';

// Generate a 6-digit numeric OTP
export function generateOTP() {
  // Generate cryptographically secure random number
  const randomBuffer = crypto.randomBytes(4);
  const randomNumber = randomBuffer.readUInt32BE(0);
  
  // Get 6 digits (000000-999999)
  const otp = (randomNumber % 1000000).toString().padStart(6, '0');
  
  return otp;
}

// Hash OTP for secure storage (optional - adds extra security)
export function hashOTP(otp) {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

// Verify OTP against hash
export function verifyOTPHash(otp, hash) {
  const otpHash = hashOTP(otp);
  return crypto.timingSafeEqual(Buffer.from(otpHash), Buffer.from(hash));
}

// Get OTP expiry time (5 minutes from now)
export function getOTPExpiry(minutes = 5) {
  return new Date(Date.now() + minutes * 60 * 1000);
}

// Check if OTP is expired
export function isOTPExpired(expiryDate) {
  return new Date() > new Date(expiryDate);
}

// Rate limiting helper - check if can send new OTP
export function canResendOTP(lastOtpSent, cooldownMinutes = 1) {
  if (!lastOtpSent) return true;
  const cooldownMs = cooldownMinutes * 60 * 1000;
  return Date.now() - new Date(lastOtpSent).getTime() >= cooldownMs;
}

// Get remaining cooldown time in seconds
export function getRemainingCooldown(lastOtpSent, cooldownMinutes = 1) {
  if (!lastOtpSent) return 0;
  const cooldownMs = cooldownMinutes * 60 * 1000;
  const elapsed = Date.now() - new Date(lastOtpSent).getTime();
  const remaining = cooldownMs - elapsed;
  return remaining > 0 ? Math.ceil(remaining / 1000) : 0;
}

export default {
  generateOTP,
  hashOTP,
  verifyOTPHash,
  getOTPExpiry,
  isOTPExpired,
  canResendOTP,
  getRemainingCooldown
};
