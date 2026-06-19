import helmet from 'helmet';
import { securityLogger } from './logger.middleware.js';

// Security headers middleware
export const securityHeaders = helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'", "'unsafe-inline'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            upgradeInsecureRequests: []
        }
    },
    hsts: {
        maxAge: 31536000,
        includeSubDomains: true,
        preload: true
    },
    frameguard: {
        action: 'deny'
    },
    noSniff: true,
    xssFilter: true,
    hidePoweredBy: true,
    referrerPolicy: {
        policy: 'same-origin'
    }
});

// HTTPS enforcement middleware
export const enforceHttps = (req, res, next) => {
    if (process.env.NODE_ENV === 'production' && !req.secure) {
        return res.redirect(`https://${req.headers.host}${req.url}`);
    }
    next();
};

// Security event logging middleware
export const logSecurityEvent = (req, res, next) => {
    const startTime = Date.now();

    // Log on response finish
    res.on('finish', () => {
        const duration = Date.now() - startTime;
        const logLevel = res.statusCode >= 400 ? 'warn' : 'info';

        securityLogger[logLevel]('Request completed', {
            method: req.method,
            path: req.path,
            statusCode: res.statusCode,
            duration: `${duration}ms`,
            ip: req.ip,
            userAgent: req.get('user-agent'),
            userId: req.user?._id
        });
    });

    next();
};

// Suspicious activity detection middleware
export const detectSuspiciousActivity = (req, res, next) => {
    // Check for multiple failed attempts (implemented in controllers)
    // Check for unusual user agents
    const userAgent = req.get('user-agent');
    if (userAgent && userAgent.includes('bot') && !userAgent.includes('Googlebot')) {
        securityLogger.warn('Bot detected', {
            ip: req.ip,
            userAgent,
            path: req.path
        });
    }

    // Check for suspicious IPs (implement with IP blacklist)
    const blacklistedIPs = process.env.BLACKLISTED_IPS?.split(',') || [];
    if (blacklistedIPs.includes(req.ip)) {
        securityLogger.warn('Blacklisted IP attempted access', {
            ip: req.ip,
            path: req.path
        });
        return res.status(403).json({
            success: false,
            message: 'Access denied'
        });
    }

    next();
};

// Request timeout middleware
export const requestTimeout = (timeout = 30000) => {
    return (req, res, next) => {
        req.setTimeout(timeout, () => {
            res.status(408).json({
                success: false,
                message: 'Request timeout'
            });
        });
        next();
    };
};

export default {
    securityHeaders,
    enforceHttps,
    logSecurityEvent,
    detectSuspiciousActivity,
    requestTimeout
};