import express from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import {
    buyTicket,
    getMyTickets,
    getTicketById,
    getTicketStats
} from "./ticket.controller.js";
import {
    validateBuyTicket,
    validateGetTicketById,
    validateGetMyTickets
} from "./ticket.validation.js";
import { ticketPurchaseLimiter } from "../../middleware/ticketRateLimiter.middleware.js";


const router = express.Router();

router.post(
    "/buy",
    ticketPurchaseLimiter,
    authMiddleware,
    validateBuyTicket,
    buyTicket
);


router.get(
    "/my-tickets",
    authMiddleware,
    validateGetMyTickets,
    getMyTickets
);

router.get(
    "/stats",
    authMiddleware,
    getTicketStats
);

router.get(
    "/:id",
    authMiddleware,
    validateGetTicketById,
    getTicketById
);

export default router;