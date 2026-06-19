import winston from 'winston';
import morgan from 'morgan';
import path from 'path';
import fs from 'fs';

// Create logs directory if it doesn't exist
const logDir = 'logs';
if (!fs.existsSync(logDir)) {
    fs.mkdirSync(logDir);
}

// Configure Winston logger
export const logger = winston.createLogger({
    level: process.env.LOG_LEVEL || 'info',
    format: winston.format.combine(
        winston.format.timestamp({
            format: 'YYYY-MM-DD HH:mm:ss'
        }),
        winston.format.errors({ stack: true }),
        winston.format.splat(),
        winston.format.json()
    ),
    defaultMeta: { service: 'lottery-api' },
    transports: [
        new winston.transports.File({
            filename: path.join(logDir, 'error.log'),
            level: 'error',
            // 5MB
            maxsize: 5242880, 
            maxFiles: 5
        }),
        new winston.transports.File({
            filename: path.join(logDir, 'combined.log'),
            maxsize: 5242880,
            maxFiles: 5
        }),
        new winston.transports.Console({
            format: winston.format.combine(
                winston.format.colorize(),
                winston.format.simple()
            )
        })
    ]
});

// Security logger
export const securityLogger = {
    info: (message, data) => {
        logger.info(`[SECURITY] ${message}`, {
            ...data,
            timestamp: new Date().toISOString()
        });
    },
    warn: (message, data) => {
        logger.warn(`[SECURITY] ${message}`, {
            ...data,
            timestamp: new Date().toISOString()
        });
    },
    error: (message, data) => {
        logger.error(`[SECURITY] ${message}`, {
            ...data,
            timestamp: new Date().toISOString()
        });
    }
};

// Audit logger
export const auditLogger = {
    log: (action, userId, data) => {
        logger.info(`[AUDIT] ${action}`, {
            userId,
            ...data,
            timestamp: new Date().toISOString(),
            ip: data?.ip,
            userAgent: data?.userAgent
        });
    },
    login: (userId, data) => {
        auditLogger.log('LOGIN', userId, data);
    },
    logout: (userId, data) => {
        auditLogger.log('LOGOUT', userId, data);
    },
    register: (userId, data) => {
        auditLogger.log('REGISTER', userId, data);
    }
};

// Request logger middleware
export const requestLogger = morgan('combined', {
    stream: {
        write: (message) => {
            logger.info(message.trim());
        }
    },
    skip: (req) => req.path === '/health' || req.path === '/'
});

// Error logger middleware
export const errorLogger = (err, req, res, next) => {
    logger.error('Error occurred:', {
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        ip: req.ip,
        userId: req.user?._id
    });
    next(err);
};

export default {
    logger,
    securityLogger,
    auditLogger,
    requestLogger,
    errorLogger
};