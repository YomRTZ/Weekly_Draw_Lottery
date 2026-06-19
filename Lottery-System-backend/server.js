import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import compression from "compression";
import hpp from "hpp";

// Import configurations
import { connectDB } from "./src/config/db.js";
import corsOptions from "./src/config/cors.js";
import mongoSanitize from "@exortek/express-mongo-sanitize";
// Import middleware
import { securityHeaders, enforceHttps, requestTimeout } from "./src/middleware/security.middleware.js";
import { requestLogger, errorLogger, logger } from "./src/middleware/logger.middleware.js";
// ONLY import globalRateLimiter (remove strictRateLimiter if not used directly)
import { globalRateLimiter } from "./src/middleware/rateLimiter.middleware.js";

// Import routes
import authRoutes from "./src/modules/auth/auth.routes.js";
import adminRoutes from "./src/modules/admin/admin.routes.js";
import drawRoutes from "./src/modules/draw/draw.routes.js";
import ticketRoutes from "./src/modules/ticket/ticket.routes.js";
import paymentRoutes from "./src/modules/payment/payment.routes.js";
import userRoutes from "./src/modules/user/user.routes.js";

// Load environment variables
dotenv.config();

// INITIALIZE APP

const app = express();
const PORT = process.env.PORT || 5000;
const isProduction = process.env.NODE_ENV === 'production';

// SECURITY MIDDLEWARE (ORDER MATTERS!)

//  HTTPS Enforcement (must be first)
app.use(enforceHttps);

// Security Headers
app.use(helmet({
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
}));

// CORS
app.use(cors(corsOptions));

// Request Timeout (prevent slowloris attacks)
app.use(requestTimeout(30000));

// Compression (must be before body parsing)
app.use(compression());

// Body Parsing with limits
app.use(express.json({ 
    limit: '10mb',
    verify: (req, res, buf) => {
        // Prevent JSON injection attacks
        try {
            JSON.parse(buf);
        } catch (e) {
            throw new Error('Invalid JSON');
        }
    }
}));
app.use(express.urlencoded({ 
    extended: true, 
    limit: '10mb' 
}));

// Data Sanitization (against NoSQL injection)
app.use(mongoSanitize({
    // Optional: allow dots in keys if needed
    allowDots: false,
    // Optional: dry run to log what would be sanitized
    dryRun: false,
    // Optional: callback after sanitization
    onSanitize: ({ key, req }) => {
        // Log sanitized keys for monitoring
        console.log(`Sanitized: ${key}`);
    }
}));

// HTTP Parameter Pollution protection
app.use(hpp());

//  Rate Limiting - USE the imported globalRateLimiter (NOT a new one)
// REMOVED: duplicate rate limiter definition
app.use(globalRateLimiter);

// Request Logging
app.use(requestLogger);

//  Custom Security Middleware
app.use(securityHeaders);


// TRUST PROXY (for production)
if (isProduction) {
    app.set('trust proxy', 1);
}


// DATABASE CONNECTION
connectDB();

// ROUTES
// Health Check & Welcome Routes
app.get("/", (req, res) => {
    res.json({
        success: true,
        message: "Lottery API Running",
        version: "1.0.0",
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString()
    });
});

app.get("/health", (req, res) => {
    res.status(200).json({
        success: true,
        status: 'healthy',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        memory: process.memoryUsage(),
        database: 'connected'
    });
});

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/tickets", ticketRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/draws", drawRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/user", userRoutes);


// ERROR HANDLING
// 404 Handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
        path: req.path
    });
});

// Global Error Handler
app.use((err, req, res, next) => {
    logger.error('Global error handler:', {
        error: err.message,
        stack: err.stack,
        path: req.path,
        method: req.method,
        ip: req.ip
    });

    // Send appropriate error response
    if (err.status === 400 || err.name === 'ValidationError') {
        return res.status(400).json({
            success: false,
            message: err.message || 'Validation error',
            errors: err.errors || undefined
        });
    }

    if (err.status === 401) {
        return res.status(401).json({
            success: false,
            message: 'Unauthorized access',
            error: isProduction ? undefined : err.message
        });
    }

    if (err.status === 403) {
        return res.status(403).json({
            success: false,
            message: 'Forbidden',
            error: isProduction ? undefined : err.message
        });
    }

    if (err.name === 'JsonWebTokenError') {
        return res.status(401).json({
            success: false,
            message: 'Invalid token'
        });
    }

    if (err.name === 'TokenExpiredError') {
        return res.status(401).json({
            success: false,
            message: 'Token expired'
        });
    }

    // MongoDB duplicate key error
    if (err.code === 11000) { 
        const field = Object.keys(err.keyPattern)[0];
        return res.status(409).json({
            success: false,
            message: `Duplicate value for ${field}`,
            field
        });
    }

    // Default error response
    res.status(err.status || 500).json({
        success: false,
        message: isProduction ? 'Internal Server Error' : err.message,
        stack: isProduction ? undefined : err.stack
    });
});


// PROCESS HANDLING
// // Graceful shutdown
const gracefulShutdown = async () => {
    console.log('Received shutdown signal. Starting graceful shutdown...');
    
    try {
        // Use mongoose.connection.close() instead of connectDB.close()
        const mongoose = await import('mongoose');
        await mongoose.default.connection.close();
        console.log('Database connection closed');
        
        // Close server
        server.close(() => {
            console.log('Server closed');
            process.exit(0);
        });
    } catch (error) {
        console.error('Error during shutdown:', error);
        process.exit(1);
    }
};

// Handle termination signals
process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
    console.error('Uncaught Exception:', error);
    logger.error('Uncaught Exception:', {
        error: error.message,
        stack: error.stack
    });
    gracefulShutdown();
});

// Handle unhandled rejections
process.on('unhandledRejection', (reason, promise) => {
    console.error('Unhandled Rejection:', reason);
    logger.error('Unhandled Rejection:', {
        reason: reason.message || reason,
        stack: reason.stack
    });
    gracefulShutdown();
});


// START SERVER
const server = app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`Server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(` URL: http://localhost:${PORT}`);
    console.log(`Security: ${isProduction ? 'Production Mode' : 'Development Mode'}`);
    console.log(`Security Headers: Enabled`);
    console.log(`Rate Limiting: ${isProduction ? 'Strict' : 'Relaxed'}`);
    console.log('='.repeat(50));
});

// Export for testing
export default app;