import express from "express";
import {
    sendOtp,
    verifyOtp,
    resendOtp,
    logout,
    refreshToken,
    getProfile,
    updateProfile,
    verifyEmail
} from "./auth.controller.js";

import { authMiddleware } from "../../middleware/auth.middleware.js";
import {
    // Remove sanitizeInput from import
    validateEmailOnly,
    validateOtpOnly,
    validateLogin
} from "../../middleware/validation.middleware.js";
import { strictRateLimiter, moderateRateLimiter } from "../../middleware/rateLimiter.middleware.js";
import { requestLogger } from "../../middleware/logger.middleware.js";

const router = express.Router();

// PUBLIC ROUTES


/**
 * @route   POST /api/auth/send-otp
 * @desc    Send OTP to email
 * @access  Public
 */
router.post(
    '/send-otp',
    strictRateLimiter,
    validateEmailOnly,    
    requestLogger,
    sendOtp
);

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP and login/register
 * @access  Public
 */
router.post(
    '/verify-otp',
    strictRateLimiter,
    validateLogin,       
    requestLogger,
    verifyOtp
);

/**
 * @route   POST /api/auth/resend-otp
 * @desc    Resend OTP
 * @access  Public
 */
router.post(
    '/resend-otp',
    strictRateLimiter,
    validateEmailOnly,   
    requestLogger,
    resendOtp
);

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (invalidate token)
 * @access  Private
 */
router.post(
    '/logout',
    moderateRateLimiter,
    authMiddleware,
    requestLogger,
    logout
);

/**
 * @route   POST /api/auth/refresh-token
 * @desc    Refresh JWT token
 * @access  Private
 */
router.post(
    '/refresh-token',
    moderateRateLimiter,
    authMiddleware,
    requestLogger,
    refreshToken
);

/**
 * @route   GET /api/auth/profile
 * @desc    Get user profile
 * @access  Private
 */
router.get(
    '/profile',
    moderateRateLimiter,
    authMiddleware,
    requestLogger,
    getProfile
);

export default router;