import rateLimit from 'express-rate-limit';
import { securityLogger } from './logger.middleware.js';
import { ipKeyGenerator } from 'express-rate-limit';
// Global rate limiter
export const globalRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, 
    max: 100, 
    message: {
        success: false,
        message: 'Too many requests. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        return ipKeyGenerator(req.ip);
    },
    handler: (req, res) => {
        securityLogger.warn('Global rate limit exceeded', {
            ip: req.ip,
            path: req.path
        });
        res.status(429).json({
            success: false,
            message: 'Too many requests. Please try again later.'
        });
    }
});

// Strict rate limiter for OTP (3 per hour)
export const strictRateLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 3,
    message: {
        success: false,
        message: 'Too many attempts. Please try again in 1 hour.'
    },
    standardHeaders: true,
    legacyHeaders: false,
      keyGenerator: (req) => {
        if (req.body?.email) {
            return `email:${req.body.email.toLowerCase()}`;
        }
        return ipKeyGenerator(req.ip);
    },
    handler: (req, res) => {
        securityLogger.warn('OTP rate limit exceeded', {
            email: req.body?.email,
            ip: req.ip,
            path: req.path
        });
        res.status(429).json({
            success: false,
            message: 'Rate limit exceeded. Maximum 3 requests per hour.',
            retryAfter: '1 hour'
        });
    }
});

// Moderate rate limiter (10 per minute)
export const moderateRateLimiter = rateLimit({
    windowMs: 60 * 1000, 
    max: 10,
    message: {
        success: false,
        message: 'Too many requests. Please slow down.'
    },
    standardHeaders: true,
    legacyHeaders: false,
   keyGenerator: (req) => {
        if (req.user?._id) {
            return `user:${req.user._id}`;
        }
        return ipKeyGenerator(req.ip);
    }
});

// Login rate limiter (5 per 15 minutes)
export const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    message: {
        success: false,
        message: 'Too many login attempts. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    keyGenerator: (req) => {
        if (req.body?.email) {
            return `login:${req.body.email.toLowerCase()}`;
        }
        return ipKeyGenerator(req.ip);
    },
    handler: (req, res) => {
        securityLogger.warn('Login rate limit exceeded', {
            email: req.body?.email,
            ip: req.ip
        });
        res.status(429).json({
            success: false,
            message: 'Too many login attempts. Please try again later.'
        });
    }
});

// IP-based rate limiter
export const ipRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 50,
    message: {
        success: false,
        message: 'Too many requests from this IP. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
     keyGenerator: (req) => ipKeyGenerator(req.ip)
});

export default {
    globalRateLimiter,
    strictRateLimiter,
    moderateRateLimiter,
    loginRateLimiter,
    ipRateLimiter
};