import express from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import {adminMiddleware } from "../../middleware/admin.middleware.js";
import {
  getRecentWinners,
  getLotteryStats,
  getUsers,
  updateUserStatus,
  deleteUser,
} from "./admin.controller.js";

const router = express.Router();

router.get(
  "/dashboard",
  authMiddleware,
  adminMiddleware,
  (req, res) => {
    res.json({ message: "Welcome Admin", user: req.user });
  }
);

router.get("/stats",   authMiddleware, adminMiddleware, getLotteryStats);
router.get("/winners", authMiddleware, adminMiddleware, getRecentWinners);

// ── User management ────────────────────────────────────────────────────────
router.get("/users",               authMiddleware, adminMiddleware, getUsers);
router.patch("/users/:id/status",  authMiddleware, adminMiddleware, updateUserStatus);
router.delete("/users/:id",        authMiddleware, adminMiddleware, deleteUser);

export default router;