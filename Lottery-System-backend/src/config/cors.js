import { logger } from '../middleware/logger.middleware.js';

const isProduction = process.env.NODE_ENV === 'production';

const corsOptions = {
    origin: (origin, callback) => {
        // Allow requests with no origin (like mobile apps or curl requests)
        if (!origin) return callback(null, true);

        // Development: allow all origins
        if (!isProduction) return callback(null, true);

        // Production: check against allowed origins
        const allowedOrigins = process.env.CORS_ORIGIN?.split(',') || [];
        
        // Check if origin is allowed
        if (allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
            callback(null, true);
        } else {
            logger.warn('CORS blocked:', { origin });
            callback(new Error('Not allowed by CORS'));
        }
    },
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
    allowedHeaders: [
        'Content-Type',
        'Authorization',
        'X-Requested-With',
        'Accept',
        'Origin',
        'Access-Control-Allow-Origin',
        'X-API-Key',
        'X-Client-Version'
    ],
    exposedHeaders: [
        'X-RateLimit-Limit',
        'X-RateLimit-Remaining',
        'X-RateLimit-Reset',
        'X-Request-ID'
    ],
    credentials: true,
    // 24 hours
    maxAge: 86400, 
    optionsSuccessStatus: 200,
    preflightContinue: false
};

export default corsOptions;