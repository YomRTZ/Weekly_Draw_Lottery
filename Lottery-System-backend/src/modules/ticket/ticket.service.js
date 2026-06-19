import mongoose from 'mongoose';
import Ticket from "../../models/Tickets.js";
import WeeklyDraw from "../../models/WeeklyDraw.js";
import User from "../../models/User.js";
import WalletTransaction from "../../models/WalletTransactions.js";
import AuditLog from "../../models/AuditLog.js";
import { generateTicketNumber } from "../../utils/generateTicketNumber.js";

const TICKET_PRICE = 10;

export const buyTicketService = async (userId, ip, userAgent, quantity = 1) => {
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Get user with balance check
        const user = await User.findById(userId).session(session);
        if (!user) {
            throw new Error('User not found');
        }

        const safeQuantity = Number.isInteger(Number(quantity)) ? Number(quantity) : 1;
        if (safeQuantity < 1) {
            throw new Error('Quantity must be >= 1');
        }

        const totalPrice = TICKET_PRICE * safeQuantity;

        if (user.walletBalance < totalPrice) {
            // Keep this message format consistent because the frontend parses it to show the "Credit Wallet" CTA.
            // Example: "Insufficient balance. Required: 50, Available: 20"
            throw new Error(`Insufficient balance. Required: ${Number(totalPrice)}, Available: ${Number(user.walletBalance)}`);
        }



        // Find active draw
        const activeDraw = await WeeklyDraw.findOne({
            status: "ACTIVE",
            endDate: { $gt: new Date() }
        }).session(session);

        if (!activeDraw) {
            throw new Error('No active draw available');
        }

        // Generate unique ticket numbers
        const tickets = [];
        let attempts = 0;
        const maxAttempts = 10 * safeQuantity;

        while (tickets.length < safeQuantity && attempts < maxAttempts) {
            const ticketNumber = generateTicketNumber();

            try {
                const created = await Ticket.create([{
                    ticketNumber,
                    userId: userId,
                    drawId: activeDraw._id,
                    price: TICKET_PRICE,
                    status: "PENDING"
                }], { session });

                tickets.push(created[0]);
            } catch (error) {
                if (error.code === 11000) {
                    attempts++;
                    continue; // try another number
                }
                throw error;
            }
        }

        if (tickets.length !== safeQuantity) {
            throw new Error('Unable to generate unique ticket numbers. Please try again.');
        }

        // Deduct wallet balance (atomic)
        const updatedUser = await User.findOneAndUpdate(
            { 
                _id: userId,
                walletBalance: { $gte: totalPrice }
            },
            { $inc: { walletBalance: -totalPrice } },
            { session, new: true }
        );

        if (!updatedUser) {
            throw new Error('Insufficient balance. Transaction cancelled.');
        }

        // Create wallet transaction record
        await WalletTransaction.create([{
            userId: userId,
            type: 'TICKET_PURCHASE',
            amount: -TICKET_PRICE,
            description: `Ticket purchase for draw #${activeDraw.weekNumber}`
        }], { session });

        // Update draw revenue
        await WeeklyDraw.findByIdAndUpdate(
            activeDraw._id,
            { $inc: { totalRevenue: totalPrice, totalTicketNumber: safeQuantity } },
            { session }
        );

        // Audit log
        await AuditLog.create([{
            userId: userId,
            action: 'TICKET_PURCHASED',
            details: {
                ticketIds: tickets.map((t) => t._id),
                ticketNumbers: tickets.map((t) => t.ticketNumber),
                drawId: activeDraw._id,
                weekNumber: activeDraw.weekNumber,
                pricePerTicket: TICKET_PRICE,
                quantity: safeQuantity,
                totalPrice
            },
            ip: ip,
            userAgent: userAgent
        }], { session });

        await session.commitTransaction();
        session.endSession();

        return {
            tickets,
            walletBalance: updatedUser.walletBalance,
            draw: {
                id: activeDraw._id,
                weekNumber: activeDraw.weekNumber
            }
        };

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};

export const getMyTicketsService = async (userId, drawId = null) => {
    const query = { userId: userId };
    if (drawId) {
        query.drawId = drawId;
    }

    const tickets = await Ticket.find(query)
        .populate('drawId', 'weekNumber status')
        .sort({ createdAt: -1 });

    return tickets;
};

export const getTicketByIdService = async (ticketId, userId) => {
    const ticket = await Ticket.findOne({
        _id: ticketId,
        userId: userId
    }).populate('drawId', 'weekNumber status winningNumber');

    if (!ticket) {
        throw new Error('Ticket not found or you do not own it');
    }

    return ticket;
};

export const getTicketStatsService = async (userId) => {
    const stats = await Ticket.aggregate([
        { $match: { userId: userId } },
        {
            $group: {
                _id: '$status',
                count: { $sum: 1 }
            }
        }
    ]);

    const total = stats.reduce((acc, curr) => acc + curr.count, 0);
    
    return {
        total,
        stats
    };
};