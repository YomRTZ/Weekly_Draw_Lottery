import express from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { getProfile, updateProfile } from "./user.controller.js";
import { validateUpdateProfile } from "./user.validation.js";
import { moderateRateLimiter } from "../../middleware/rateLimiter.middleware.js";
import { getWalletBalance, creditWallet } from "../wallet/wallet.controller.js";

const router = express.Router();

router.get(
    "/profile",
    moderateRateLimiter,
    authMiddleware,
    getProfile
);

router.put(
    "/profile",
    moderateRateLimiter,
    authMiddleware,
    validateUpdateProfile,
    updateProfile
);

// Wallet endpoints
router.get(
    "/wallet",
    moderateRateLimiter,
    authMiddleware,
    getWalletBalance
);

router.post(
    "/wallet/credit",
    moderateRateLimiter,
    authMiddleware,
    creditWallet
);

export default router;