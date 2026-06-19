import mongoose from 'mongoose';
import WeeklyDraw from "../../models/WeeklyDraw.js";
import Ticket from "../../models/Tickets.js";
import User from "../../models/User.js";
import { sendEmail } from "../../utils/sendEmail.js";
import { 
    getWeek, 
    startOfWeek, 
    endOfWeek 
} from 'date-fns';
import crypto from 'crypto';

// Create new draw
export const createDrawService = async () => {
    // Check active draw
    const activeDraw = await WeeklyDraw.findOne({ status: 'ACTIVE' });
    if (activeDraw) {
        throw new Error('Active draw already exists');
    }

    const now = new Date();
    const draw = await WeeklyDraw.create({
        weekNumber: getWeek(now, { weekStartsOn: 1 }),
        year: now.getFullYear(),
        startDate: startOfWeek(now, { weekStartsOn: 1 }),
        endDate: endOfWeek(now, { weekStartsOn: 1 }),
        status: 'ACTIVE'
    });

    return draw;
};

// Get current draw
export const getCurrentDrawService = async () => {
    const draw = await WeeklyDraw.findOne({ status: 'ACTIVE' });
    if (!draw) {
        throw new Error('No active draw found');
    }
    return draw;
};

// Run draw (secure version)
export const runDrawService = async () => {
    // Start a session for transaction
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        // Find active draw with lock
        const draw = await WeeklyDraw.findOne(
            { status: 'ACTIVE' },
            null,
            { session }
        );
        
        if (!draw) {
            throw new Error('No active draw found');
        }

        //  Get all tickets for this draw
        const tickets = await Ticket.find(
            { drawId: draw._id },
            null,
            { session }
        );
        
        if (tickets.length === 0) {
            throw new Error('No tickets sold for this draw');
        }

        //  Secure random selection
        const randomIndex = crypto.randomInt(0, tickets.length);
        const winningTicket = tickets[randomIndex];

        //  Calculate prize pool (53% of total revenue)
        const prizePool = draw.totalRevenue * 0.53;

        //  Update winner's wallet (ATOMIC)
        const winner = await User.findByIdAndUpdate(
            winningTicket.userId,
            { $inc: { walletBalance: prizePool } },
            { session, new: true }
        );

        if (!winner) {
            throw new Error('Winner not found');
        }

        //  Create wallet transaction record
        await WalletTransaction.create([{
            userId: winningTicket.userId,
            type: 'WIN',
            amount: prizePool,
            description: `Draw #${draw.weekNumber} winning prize`
        }], { session });

        // Update ticket status
        await Ticket.updateMany(
            { drawId: draw._id },
            { 
                $set: { 
                    status: { 
                        $cond: {
                            if: { $eq: ['$_id', winningTicket._id] },
                            then: 'WON',
                            else: 'LOST'
                        }
                    }
                }
            },
            { session }
        );

        // Update draw as completed
        draw.status = 'COMPLETED';
        draw.prizePool = prizePool;
        draw.winningTicketId = winningTicket._id;
        draw.winnerUserId = winningTicket.userId;
        draw.winningNumber = winningTicket.ticketNumber;
        draw.winnersCount = 1;
        draw.payoutPerWinner = prizePool;
        await draw.save({ session });

        // Create next draw
        const now = new Date();
        await WeeklyDraw.create([{
            weekNumber: getWeek(now, { weekStartsOn: 1 }),
            year: now.getFullYear(),
            startDate: startOfWeek(now, { weekStartsOn: 1 }),
            endDate: endOfWeek(now, { weekStartsOn: 1 }),
            status: 'ACTIVE'
        }], { session });

        // ALL SUCCEEDED - Commit transaction
        await session.commitTransaction();
        session.endSession();

        // Send email (outside transaction - can fail)
        try {
            await sendEmail(
                winner.email,
                '🎉 Lottery Winner!',
                `
                <h2>Congratulations!</h2>
                <p>You won Weekly Draw #${draw.weekNumber}!</p>
                <p><strong>Winning Ticket:</strong> ${winningTicket.ticketNumber}</p>
                <p><strong>Prize:</strong> ${prizePool} ETB</p>
                <p>The prize has been credited to your wallet.</p>
                `
            );
        } catch (emailError) {
            // Log email failure but don't rollback
            console.error('Email sending failed:', emailError);
        }
// After creating draw
await AuditLog.create({
    userId: req.user._id,
    action: 'DRAW_CREATED',
    details: {
        drawId: draw._id,
        weekNumber: draw.weekNumber,
        startDate: draw.startDate,
        endDate: draw.endDate
    },
    ip: req.ip,
    userAgent: req.get('user-agent')
});

// After running draw
await AuditLog.create({
    userId: req.user._id,
    action: 'DRAW_COMPLETED',
    details: {
        drawId: draw._id,
        weekNumber: draw.weekNumber,
        winningTicket: winningTicket.ticketNumber,
        prizePool: prizePool,
        winnerId: winningTicket.userId
    },
    ip: req.ip,
    userAgent: req.get('user-agent')
});
        return {
            draw,
            winningTicket: winningTicket.ticketNumber,
            prizePool,
            winnerId: winningTicket.userId
        };

    
    } catch (error) {
        //ANY FAILURE - Rollback everything!
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};
// Get draw history
export const getDrawHistoryService = async (limit = 10, page = 1) => {
    const skip = (page - 1) * limit;
    
    const draws = await WeeklyDraw.find({ status: 'COMPLETED' })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('winnerUserId', 'email walletBalance');

    const total = await WeeklyDraw.countDocuments({ status: 'COMPLETED' });

    return {
        draws,
        pagination: {
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        }
    };
};

// Get draw by ID
export const getDrawByIdService = async (drawId) => {
    const draw = await WeeklyDraw.findById(drawId)
        .populate('winnerUserId', 'email walletBalance')
        .populate('winningTicketId', 'ticketNumber userId');

    if (!draw) {
        throw new Error('Draw not found');
    }

    return draw;
};