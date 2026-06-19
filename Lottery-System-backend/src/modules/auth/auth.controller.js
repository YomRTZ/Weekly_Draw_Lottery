import User from '../../models/User.js';
import OTPService from '../../services/otp.service.js';
import { generateToken } from '../../utils/generateToken.js';
import { auditLogger, securityLogger } from '../../middleware/logger.middleware.js';

// Send OTP
export const sendOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        // Generate and send OTP
        await OTPService.generateAndSendOTP(
            email,
            req.ip,
            req.get('user-agent')
        );

        // Log successful OTP send
        securityLogger.info('OTP sent successfully', {
            email,
            ip: req.ip
        });

        return res.status(200).json({
            success: true,
            message: 'OTP sent successfully',
            expiresIn: 5 * 60 
        });

    } catch (error) {
        console.error('Send OTP Error:', error);
        securityLogger.error('Send OTP failed', {
            email: req.body?.email,
            error: error.message,
            ip: req.ip
        });

        const statusCode = error.message.includes('Rate limit') ? 429 : 400;
        return res.status(statusCode).json({
            success: false,
            message: error.message || 'Failed to send OTP'
        });
    }
};

// Verify OTP
export const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({
                success: false,
                message: 'Email and OTP are required'
            });
        }

        // Verify OTP
        await OTPService.verifyOTP(email, otp);

        // Find or create user
        let user = await User.findOne({ email: email.toLowerCase() });

        if (!user) {
            // Create new user
            const isSuperAdmin = email.toLowerCase() === process.env.SUPER_ADMIN_EMAIL?.toLowerCase();

            user = await User.create({
                email: email.toLowerCase(),
                role: isSuperAdmin ? 'Admin' : 'Customer',
                walletBalance: 0,
                emailVerified: true,
                lastLogin: new Date(),
                lastIP: req.ip
            });

            // Log registration
            auditLogger.register(user._id, {
                email: user.email,
                role: user.role,
                ip: req.ip
            });
        } else {
            // Update existing user
            user.lastLogin = new Date();
            user.lastIP = req.ip;
            user.loginCount += 1;
            await user.save();

            // Log login
            auditLogger.login(user._id, {
                email: user.email,
                ip: req.ip,
                userAgent: req.get('user-agent')
            });
        }

        // Generate JWT token
        const token = generateToken({
            userId: user._id,
            email: user.email,
            role: user.role,
            tokenVersion: user.tokenVersion
        });

        // Sanitize user response
        const sanitizedUser = {
            id: user._id,
            email: user.email,
            role: user.role,
            walletBalance: user.walletBalance,
            isEmailVerified: user.emailVerified,
            createdAt: user.createdAt
        };

        return res.status(200).json({
            success: true,
            message: 'OTP verified successfully',
            token,
            user: sanitizedUser
        });

    } catch (error) {
        console.error('Verify OTP Error:', error);
        securityLogger.error('Verify OTP failed', {
            email: req.body?.email,
            error: error.message,
            ip: req.ip
        });

        const statusCode = error.message.includes('locked') ? 429 : 400;
        return res.status(statusCode).json({
            success: false,
            message: error.message || 'Failed to verify OTP'
        });
    }
};

// Resend OTP
export const resendOtp = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({
                success: false,
                message: 'Email is required'
            });
        }

        // Resend OTP
        await OTPService.resendOTP(
            email,
            req.ip,
            req.get('user-agent')
        );

        securityLogger.info('OTP resent successfully', {
            email,
            ip: req.ip
        });

        return res.status(200).json({
            success: true,
            message: 'OTP resent successfully',
            expiresIn: 5 * 60
        });

    } catch (error) {
        console.error('Resend OTP Error:', error);
        securityLogger.error('Resend OTP failed', {
            email: req.body?.email,
            error: error.message,
            ip: req.ip
        });

        const statusCode = error.message.includes('wait') ? 429 : 400;
        return res.status(statusCode).json({
            success: false,
            message: error.message || 'Failed to resend OTP'
        });
    }
};

// Logout
export const logout = async (req, res) => {
    try {
        // Invalidate token by incrementing tokenVersion
        await User.findByIdAndUpdate(req.user._id, {
            $inc: { tokenVersion: 1 }
        });

        auditLogger.logout(req.user._id, {
            email: req.user.email,
            ip: req.ip
        });

        return res.status(200).json({
            success: true,
            message: 'Logged out successfully'
        });

    } catch (error) {
        console.error('Logout Error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to logout'
        });
    }
};

// Refresh token
export const refreshToken = async (req, res) => {
    try {
        const user = req.user;

        const token = generateToken({
            userId: user._id,
            email: user.email,
            role: user.role,
            tokenVersion: user.tokenVersion
        });

        return res.status(200).json({
            success: true,
            token,
            expiresIn: process.env.JWT_EXPIRY || '7d'
        });

    } catch (error) {
        console.error('Refresh Token Error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to refresh token'
        });
    }
};

// Get profile
export const getProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id)
            .select('-__v -tokenVersion');

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error('Get Profile Error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get profile'
        });
    }
};

// Update profile
export const updateProfile = async (req, res) => {
    try {
        const { email } = req.body;
        const updates = {};

        if (email) {
            updates.email = email.toLowerCase().trim();
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            updates,
            { new: true, runValidators: true }
        ).select('-__v -tokenVersion');

        return res.status(200).json({
            success: true,
            user,
            message: 'Profile updated successfully'
        });

    } catch (error) {
        console.error('Update Profile Error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to update profile'
        });
    }
};

// Verify email
export const verifyEmail = async (req, res) => {
    try {
        const { token } = req.params;

        // Verify token (implement email verification token logic)
        // For now, we'll just return success
        return res.status(200).json({
            success: true,
            message: 'Email verified successfully'
        });

    } catch (error) {
        console.error('Verify Email Error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to verify email'
        });
    }
};

export default {
    sendOtp,
    verifyOtp,
    resendOtp,
    logout,
    refreshToken,
    getProfile,
    updateProfile,
    verifyEmail
};