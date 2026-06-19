import crypto from 'crypto';

export const generateOtp = (length = 6) => {
    // Generate cryptographically secure OTP
    const min = Math.pow(10, length - 1);
    const max = Math.pow(10, length) - 1;
    const otp = crypto.randomInt(min, max + 1);
    return otp.toString().padStart(length, '0');
};

export const generateSecureOtp = (length = 6) => {
    // Alternative method using random bytes
    const bytes = crypto.randomBytes(Math.ceil(length / 2));
    const hex = bytes.toString('hex');
    return hex.slice(0, length);
};

export default generateOtp;