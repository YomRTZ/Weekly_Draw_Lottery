import WalletTransaction from "../../models/WalletTransactions.js";
import User from "../../models/User.js";

export const getWalletBalanceService = async (userId) => {
    const user = await User.findById(userId).select('walletBalance email');
    if (!user) {
        throw new Error('User not found');
    }
    return user;
};

export const creditWalletService = async (userId, amount) => {
    if (amount <= 0) {
        throw new Error('Amount must be greater than 0');
    }

    // Update user wallet balance
    const user = await User.findByIdAndUpdate(
        userId,
        { $inc: { walletBalance: amount } },
        { new: true }
    ).select('walletBalance email');

    if (!user) {
        throw new Error('User not found');
    }

    // Create wallet transaction record
    await WalletTransaction.create({
        userId,
        type: 'PAYMENT',
        amount,
        description: `Wallet credit of ${amount} ETB`,
    });

    return user;
};

export const getWalletTransactionsService = async (userId, limit = 10, page = 1) => {
    const skip = (page - 1) * limit;

    const transactions = await WalletTransaction.find({ userId: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await WalletTransaction.countDocuments({ userId: userId });

    return {
        transactions,
        pagination: {
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        }
    };
};

export const getWalletStatsService = async (userId) => {
    const stats = await WalletTransaction.aggregate([
        { $match: { userId: userId } },
        {
            $group: {
                _id: '$type',
                totalAmount: { $sum: '$amount' },
                count: { $sum: 1 }
            }
        }
    ]);

    const totalDeposits = stats
        .filter(s => s._id === 'PAYMENT')
        .reduce((acc, curr) => acc + curr.totalAmount, 0);

    const totalSpent = stats
        .filter(s => s._id === 'TICKET_PURCHASE')
        .reduce((acc, curr) => acc + Math.abs(curr.totalAmount), 0);

    const totalWon = stats
        .filter(s => s._id === 'WIN')
        .reduce((acc, curr) => acc + curr.totalAmount, 0);

    return {
        totalDeposits,
        totalSpent,
        totalWon,
        byType: stats
    };
};