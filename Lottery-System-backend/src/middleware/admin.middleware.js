import authMiddleware from './auth.middleware.js';
import { securityLogger } from './logger.middleware.js';

export const adminMiddleware = async (req, res, next) => {
    try {
        // First, authenticate
        await new Promise((resolve, reject) => {
            authMiddleware(req, res, (err) => {
                if (err) reject(err);
                else resolve();
            });
        });

        // Check if user is admin
        if (req.user.role !== 'Admin') {
            securityLogger.warn('Admin access denied', {
                userId: req.user._id,
                email: req.user.email,
                path: req.path,
                ip: req.ip
            });
            return res.status(403).json({
                success: false,
                message: 'Admin access required.'
            });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Authentication required.'
        });
    }
};

export default adminMiddleware;