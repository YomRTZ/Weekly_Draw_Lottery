import express from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import {
    createPayment,
    verifyPayment,
    chapaWebhook,
    getPaymentHistory
} from "./payment.controller.js";
import {
    validateCreatePayment,
    validateVerifyPayment,
    validateGetPaymentHistory
} from "./payment.validation.js";
import { strictRateLimiter } from "../../middleware/rateLimiter.middleware.js";

const router = express.Router();

router.post(
    "/create",
    strictRateLimiter,
    authMiddleware,
    validateCreatePayment,
    createPayment
);

router.get(
    "/verify/:tx_ref",
    validateVerifyPayment,
    verifyPayment
);

router.post(
    "/webhook",
    chapaWebhook
);

router.get(
    "/history",
    authMiddleware,
    validateGetPaymentHistory,
    getPaymentHistory
);

export default router;