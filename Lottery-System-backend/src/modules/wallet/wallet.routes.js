import express from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import {
    getWalletBalance,
    getWalletTransactions,
    getWalletStats
} from "./wallet.controller.js";
import { validateGetTransactions } from "./wallet.validation.js";
import { moderateRateLimiter } from "../../middleware/rateLimiter.middleware.js";

const router = express.Router();

router.get(
    "/balance",
    moderateRateLimiter,
    authMiddleware,
    getWalletBalance
);

router.get(
    "/transactions",
    moderateRateLimiter,
    authMiddleware,
    validateGetTransactions,
    getWalletTransactions
);

router.get(
    "/stats",
    moderateRateLimiter,
    authMiddleware,
    getWalletStats
);

export default router;