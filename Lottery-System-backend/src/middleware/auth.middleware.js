import { verifyToken } from '../utils/generateToken.js';
import User from '../models/User.js';
import { securityLogger } from './logger.middleware.js';

export const authMiddleware = async (req, res, next) => {
    try {
        //  Get token from header
        const authHeader = req.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'No token provided. Please authenticate.'
            });
        }

        const token = authHeader.split(' ')[1];

        //  Verify token
        let decoded;
        try {
            decoded = verifyToken(token);
        } catch (error) {
            if (error.name === 'TokenExpiredError') {
                return res.status(401).json({
                    success: false,
                    message: 'Token expired. Please login again.'
                });
            }
            if (error.name === 'JsonWebTokenError') {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid token. Please login again.'
                });
            }
            throw error;
        }

        // Find user
        const user = await User.findById(decoded.userId)
            .select('-__v');

        if (!user) {
            return res.status(401).json({
                success: false,
                message: 'User not found. Please login again.'
            });
        }

        //  Check if user is active
        if (user.status === 'SUSPENDED') {
            securityLogger.warn('Suspended user attempted access', {
                userId: user._id,
                email: user.email,
                ip: req.ip
            });
            return res.status(403).json({
                success: false,
                message: 'Account suspended. Contact support.'
            });
        }

        // Check token version (for logout all devices)
        if (decoded.tokenVersion && user.tokenVersion !== decoded.tokenVersion) {
            return res.status(401).json({
                success: false,
                message: 'Token invalidated. Please login again.'
            });
        }

        // Check IP change (optional)
        if (process.env.CHECK_IP_CHANGE === 'true') {
            const lastIP = user.lastIP || req.ip;
            if (lastIP !== req.ip && user.lastLogin) {
                securityLogger.warn('IP change detected', {
                    userId: user._id,
                    email: user.email,
                    oldIP: lastIP,
                    newIP: req.ip
                });
            }
        }

        //  Attach user to request
        req.user = user;
        req.token = token;
        req.decoded = decoded;

        //  Update last activity (async, don't await)
        user.lastActivity = new Date();
        user.lastIP = req.ip;
        user.save({ validateBeforeSave: false }).catch(error => {
            console.error('Error updating user activity:', error);
        });

        next();

    } catch (error) {
        console.error('Auth Middleware Error:', error);
        securityLogger.error('Authentication failed', {
            error: error.message,
            ip: req.ip,
            path: req.path
        });

        return res.status(500).json({
            success: false,
            message: 'Authentication failed. Please try again.'
        });
    }
};

export default authMiddleware;