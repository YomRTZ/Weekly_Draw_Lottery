import * as walletService from './wallet.service.js';

export const getWalletBalance = async (req, res) => {
    try {
        const user = await walletService.getWalletBalanceService(req.user._id);

        return res.json({
            success: true,
            balance: user.walletBalance,
            email: user.email
        });

    } catch (error) {
        console.error('Get wallet error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get wallet balance'
        });
    }
};

export const creditWallet = async (req, res) => {
    try {
        const { amount } = req.body;

        if (!amount) {
            return res.status(400).json({
                success: false,
                message: 'Amount is required'
            });
        }

        const user = await walletService.creditWalletService(req.user._id, amount);

        return res.json({
            success: true,
            balance: user.walletBalance,
            message: `Successfully added $${amount} to wallet`
        });

    } catch (error) {
        console.error('Credit wallet error:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Failed to credit wallet'
        });
    }
};

export const getWalletTransactions = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const page = parseInt(req.query.page) || 1;

        const result = await walletService.getWalletTransactionsService(
            req.user._id,
            limit,
            page
        );

        return res.json({
            success: true,
            ...result
        });

    } catch (error) {
        console.error('Get transactions error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get transactions'
        });
    }
};

export const getWalletStats = async (req, res) => {
    try {
        const stats = await walletService.getWalletStatsService(req.user._id);

        return res.json({
            success: true,
            stats
        });

    } catch (error) {
        console.error('Get wallet stats error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get wallet stats'
        });
    }
};