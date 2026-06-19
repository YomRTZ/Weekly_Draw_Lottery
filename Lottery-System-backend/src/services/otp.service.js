import OTP from '../models/OTP.js';
import { generateOtp } from '../utils/generateOtp.js';
import { sendOtpEmail } from '../utils/sendEmail.js';
import { securityLogger } from '../middleware/logger.middleware.js';

const OTP_CONSTANTS = {
    EXPIRY_MINUTES: 5,
    MAX_ATTEMPTS: 5,
    LOCKOUT_MINUTES: 15,
    RATE_LIMIT_HOURS: 1,
    RATE_LIMIT_MAX: 3,
    RESEND_COOLDOWN_SECONDS: 60
};

export class OTPService {
   
    // Generate and send OTP
    
    static async generateAndSendOTP(email, ip, userAgent) {
        const sanitizedEmail = email.toLowerCase().trim();

        // Check rate limiting
        await this.checkRateLimit(sanitizedEmail);

        // Check cooldown
        await this.checkCooldown(sanitizedEmail);

        // Generate OTP
        const otp = generateOtp();

        // Save OTP to database
        const otpRecord = await this.saveOTP(sanitizedEmail, otp, ip, userAgent);

        // Send email (async)
        try {
            await sendOtpEmail(sanitizedEmail, otp, OTP_CONSTANTS.EXPIRY_MINUTES);
        } catch (error) {
            securityLogger.error('Failed to send OTP email', {
                email: sanitizedEmail,
                error: error.message
            });
        }

        return otpRecord;
    }

  
   // Verify OTP
 
    static async verifyOTP(email, otp) {
        const sanitizedEmail = email.toLowerCase().trim();

        // Find valid OTP
        const otpRecord = await OTP.findOne({
            email: sanitizedEmail,
            isUsed: false,
            expiresAt: { $gt: new Date() }
        });

        if (!otpRecord) {
            throw new Error('Invalid or expired OTP');
        }

        // Check if locked
        if (otpRecord.lockUntil && otpRecord.lockUntil > new Date()) {
            const remainingMinutes = Math.ceil(
                (otpRecord.lockUntil - new Date()) / 60000
            );
            throw new Error(`Account locked. Try again in ${remainingMinutes} minutes`);
        }

        // Check attempts
        if (otpRecord.failedAttempts >= OTP_CONSTANTS.MAX_ATTEMPTS) {
            await this.lockOTP(otpRecord._id);
            throw new Error(`Too many failed attempts. Try again in ${OTP_CONSTANTS.LOCKOUT_MINUTES} minutes`);
        }

        // Verify OTP
        if (otpRecord.otp !== otp) {
            // Increment failed attempts
            otpRecord.failedAttempts += 1;
            
            // Lock if max attempts reached
            if (otpRecord.failedAttempts >= OTP_CONSTANTS.MAX_ATTEMPTS) {
                otpRecord.lockUntil = new Date(Date.now() + OTP_CONSTANTS.LOCKOUT_MINUTES * 60 * 1000);
            }
            
            await otpRecord.save();
            const remaining = OTP_CONSTANTS.MAX_ATTEMPTS - otpRecord.failedAttempts;
            throw new Error(`Invalid OTP. ${Math.max(0, remaining)} attempts remaining`);
        }

        // Mark as used
        otpRecord.isUsed = true;
        otpRecord.verifiedAt = new Date();
        otpRecord.failedAttempts = 0;
        otpRecord.lockUntil = null;
        await otpRecord.save();
        
        return otpRecord;
    }


  // Resend OTP
   
    static async resendOTP(email, ip, userAgent) {
        const sanitizedEmail = email.toLowerCase().trim();

        // Check if there's an active OTP
        const existingOtp = await OTP.findOne({
            email: sanitizedEmail,
            isUsed: false,
            expiresAt: { $gt: new Date() }
        });

        if (!existingOtp) {
            // No active OTP, generate new
            return this.generateAndSendOTP(email, ip, userAgent);
        }

        // Check cooldown
        const timeSinceLastOtp = Date.now() - existingOtp.createdAt.getTime();
        const minResendTime = OTP_CONSTANTS.RESEND_COOLDOWN_SECONDS * 1000;

        if (timeSinceLastOtp < minResendTime) {
            const remainingSeconds = Math.ceil(
                (minResendTime - timeSinceLastOtp) / 1000
            );
            throw new Error(`Please wait ${remainingSeconds} seconds before resending`);
        }

        // Generate new OTP
        const otp = generateOtp();

        // Update existing OTP
        existingOtp.otp = otp;
        existingOtp.expiresAt = new Date(Date.now() + OTP_CONSTANTS.EXPIRY_MINUTES * 60 * 1000);
        existingOtp.failedAttempts = 0;
        existingOtp.lockUntil = null;
        existingOtp.createdAt = new Date();
        await existingOtp.save();

        // Send email (async)
        try {
            await sendOtpEmail(sanitizedEmail, otp, OTP_CONSTANTS.EXPIRY_MINUTES);
        } catch (error) {
            securityLogger.error('Failed to resend OTP email', {
                email: sanitizedEmail,
                error: error.message
            });
        }

        return existingOtp;
    }

  
    //  Check rate limit
  
    static async checkRateLimit(email) {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const recentRequests = await OTP.countDocuments({
            email,
            createdAt: { $gte: oneHourAgo },
            isUsed: false
        });

        if (recentRequests >= OTP_CONSTANTS.RATE_LIMIT_MAX) {
            throw new Error('Rate limit exceeded. Please try again later.');
        }
    }

   
  //  Check cooldown
  
    static async checkCooldown(email) {
        const recentOtp = await OTP.findOne({
            email,
            createdAt: {
                $gt: new Date(Date.now() - OTP_CONSTANTS.RESEND_COOLDOWN_SECONDS * 1000)
            },
            isUsed: false
        });

        if (recentOtp) {
            const remainingSeconds = Math.ceil(
                (recentOtp.createdAt.getTime() + OTP_CONSTANTS.RESEND_COOLDOWN_SECONDS * 1000 - Date.now()) / 1000
            );
            throw new Error(`Please wait ${remainingSeconds} seconds before requesting another OTP`);
        }
    }

   
     // Save OTP to database - FIXED: Removed transactions
   
    static async saveOTP(email, otp, ip, userAgent) {
        try {
            // Delete old unused OTPs (without transaction)
            await OTP.deleteMany({
                email,
                isUsed: false
            });

            // Create new OTP (without transaction)
            const otpRecord = await OTP.create({
                email,
                otp,
                expiresAt: new Date(Date.now() + OTP_CONSTANTS.EXPIRY_MINUTES * 60 * 1000),
                attempts: 0,
                failedAttempts: 0,
                isUsed: false,
                ipAddress: ip,
                userAgent,
                requestHistory: [new Date()]
            });

            return otpRecord;
        } catch (error) {
            console.error('Save OTP Error:', error);
            throw error;
        }
    }

 
 // Lock OTP
     
    static async lockOTP(otpId) {
        await OTP.findOneAndUpdate(
            { _id: otpId },
            {
                lockUntil: new Date(Date.now() + OTP_CONSTANTS.LOCKOUT_MINUTES * 60 * 1000),
                failedAttempts: 0
            }
        );
    }

  
   // leanup expired OTPs
    static async cleanupExpiredOTPs() {
        try {
            const result = await OTP.deleteMany({
                $or: [
                    { expiresAt: { $lt: new Date() } },
                    { isUsed: true, createdAt: { $lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } }
                ]
            });
            console.log(`Cleaned up ${result.deletedCount} expired OTPs`);
            return result;
        } catch (error) {
            console.error('OTP Cleanup Error:', error);
            throw error;
        }
    }
}

export default OTPService;