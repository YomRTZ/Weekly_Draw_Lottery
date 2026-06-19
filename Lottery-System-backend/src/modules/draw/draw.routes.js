import express from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { adminMiddleware } from "../../middleware/admin.middleware.js";
import {
    createDraw,
    getCurrentDraw,
    getDrawHistory,
    runDraw,
    getDrawById
} from "./draw.controller.js";
import {
    validateCreateDraw,
    validateRunDraw,
    validateGetDrawHistory,
    validateGetDrawById
} from "./draw.validation.js";
import AuditLog from "../../models/AuditLog.js";
const router = express.Router();

// Admin only routes
router.post(
    "/create",
    authMiddleware,
    adminMiddleware,
    validateCreateDraw,
    createDraw
);

router.post(
    "/run",
    authMiddleware,
    adminMiddleware,
    validateRunDraw,
    runDraw
);

// Public/authenticated routes
router.get(
    "/current",
    authMiddleware,
    getCurrentDraw
);

router.get(
    "/history",
    validateGetDrawHistory,
    getDrawHistory
);

router.get(
    "/:id",
    authMiddleware,
    validateGetDrawById,
    getDrawById
);
router.get(
    "/audit/logs",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const { limit = 100, page = 1, action, userId } = req.query;
            
            const skip = (page - 1) * limit;
            const query = {};
            
            if (action) query.action = action;
            if (userId) query.userId = userId;
            
            const logs = await AuditLog.find(query)
                .sort({ createdAt: -1 })
                .skip(parseInt(skip))
                .limit(parseInt(limit))
                .populate('userId', 'email role');
            
            const total = await AuditLog.countDocuments(query);
            
            res.json({
                success: true,
                logs,
                pagination: {
                    total,
                    page: parseInt(page),
                    limit: parseInt(limit),
                    pages: Math.ceil(total / limit)
                }
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);
router.get(
    "/audit/draw/:drawId",
    authMiddleware,
    adminMiddleware,
    async (req, res) => {
        try {
            const { drawId } = req.params;
            
            const logs = await AuditLog.find({
                'details.drawId': drawId
            })
                .sort({ createdAt: -1 })
                .populate('userId', 'email role');
            
            res.json({
                success: true,
                logs,
                count: logs.length
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message
            });
        }
    }
);

export default router;