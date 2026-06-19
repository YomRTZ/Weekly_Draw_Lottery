import rateLimit from 'express-rate-limit';
import { securityLogger } from './logger.middleware.js';
import { ipKeyGenerator } from 'express-rate-limit';
export const ticketPurchaseLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 30,
  message: {
    success: false,
    message: 'Too many ticket purchase attempts. Please try again later.'
  },
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => ipKeyGenerator(req.ip),
  handler: (req, res) => {
    securityLogger.warn('Ticket purchase rate limit exceeded', {
      ip: req.ip,
      path: req.path,
      userId: req.user?._id
    });

    res.status(429).json({
      success: false,
      message: 'Rate limit exceeded for ticket purchases. Please try again later.'
    });
  }
});

