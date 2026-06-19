import mongoose from 'mongoose';
import axios from 'axios';
import Payment from "../../models/Payments.js";
import User from "../../models/User.js";
import WalletTransaction from "../../models/WalletTransactions.js";

export const createPaymentService = async (userId, amount, email, ip, userAgent) => {
    const txRef = `LOTTERY-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;

    const user = await User.findById(userId);
    if (!user) {
        throw new Error('User not found');
    }

    const payment = await Payment.create({
        userId: userId,
        amount: amount,
        txRef: txRef,
        status: "PENDING"
    });

    const chapaPayload = {
        amount: amount.toString(),
        currency: "ETB",
        email: email,
        first_name: email.split('@')[0] || 'Customer',
        last_name: 'User',
        tx_ref: txRef,
        callback_url: `${process.env.CHAPA_CALLBACK_URL}/api/payment/webhook`,
        return_url: `${process.env.FRONTEND_URL}/payment/success?tx_ref=${txRef}`,
        customization: {
            title: "Lottery Tickets",
            description: `Purchase ${amount} ETB lottery tickets`
        }
    };

    try {
        const chapaRes = await axios.post(
            "https://api.chapa.co/v1/transaction/initialize",
            chapaPayload,
            {
                headers: {
                    Authorization: `Bearer ${process.env.CHAPA_SECRET}`,
                    'Content-Type': 'application/json'
                },
                timeout: 30000
            }
        );

        if (!chapaRes.data || chapaRes.data.status !== 'success') {
            const errorMsg = chapaRes.data?.message || 'Chapa initialization failed';
            throw new Error(errorMsg);
        }

        if (!chapaRes.data.data || !chapaRes.data.data.checkout_url) {
            throw new Error('Invalid response from Chapa: Missing checkout_url');
        }

        return {
            payment,
            checkout_url: chapaRes.data.data.checkout_url,
            txRef: txRef
        };

    } catch (error) {
        if (error.response) {
            let errorMessage = 'Payment initialization failed';
            if (error.response.data) {
                const errData = error.response.data;
                if (typeof errData.message === 'object') {
                    errorMessage = Object.entries(errData.message)
                        .map(([key, value]) => `${key}: ${value}`)
                        .join(', ');
                } else if (errData.message) {
                    errorMessage = errData.message;
                }
            }
            throw new Error(`Chapa Error: ${errorMessage}`);
        } else if (error.request) {
            throw new Error('Payment service is currently unavailable');
        } else {
            throw error;
        }
    }
};

export const handleWebhookService = async (webhookData, ip, userAgent) => {
    const { tx_ref, status } = webhookData;

    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const payment = await Payment.findOne({ txRef: tx_ref }).session(session);
        if (!payment) {
            throw new Error('Payment not found');
        }

        // Idempotency: already processed, return success without double-crediting
        if (payment.status === 'SUCCESS') {
            await session.commitTransaction();
            session.endSession();
            return { success: true, message: 'Already processed' };
        }

        if (status === 'success') {
            payment.status = 'SUCCESS';
            await payment.save({ session });

            const user = await User.findByIdAndUpdate(
                payment.userId,
                { $inc: { walletBalance: payment.amount } },
                { session, new: true }
            );

            if (!user) {
                throw new Error('User not found');
            }

            await WalletTransaction.create([{
                userId: payment.userId,
                type: 'PAYMENT',
                amount: payment.amount,
                description: `Wallet top-up via Chapa: ${tx_ref}`,
            }], { session });

            await session.commitTransaction();
            session.endSession();

            return {
                success: true,
                message: 'Payment processed successfully',
                amount: payment.amount,
                newBalance: user.walletBalance
            };
        }

        // Any other status = failed
        payment.status = 'FAILED';
        await payment.save({ session });

        await session.commitTransaction();
        session.endSession();

        return { success: false, message: 'Payment failed' };

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};

export const verifyPaymentService = async (txRef) => {
    // Use a session so the balance credit and status update are atomic
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
        const payment = await Payment.findOne({ txRef }).session(session);
        if (!payment) {
            await session.abortTransaction();
            session.endSession();
            throw new Error('Payment not found');
        }

        // Already credited — return current balance without touching DB again
        if (payment.status === 'SUCCESS') {
            await session.commitTransaction();
            session.endSession();

            const user = await User.findById(payment.userId).select('walletBalance');
            return {
                success: true,
                message: 'Payment already verified',
                amount: payment.amount,
                newBalance: user?.walletBalance ?? 0,
            };
        }

        // Confirm with Chapa
        const chapaRes = await axios.get(
            `https://api.chapa.co/v1/transaction/verify/${encodeURIComponent(txRef)}`,
            {
                headers: { Authorization: `Bearer ${process.env.CHAPA_SECRET}` },
                timeout: 30000,
            }
        );

        const chapaStatus = chapaRes.data?.data?.status;

        if (chapaStatus === 'success') {
            payment.status = 'SUCCESS';
            await payment.save({ session });

            const user = await User.findByIdAndUpdate(
                payment.userId,
                { $inc: { walletBalance: payment.amount } },
                { session, new: true }
            );

            if (!user) {
                throw new Error('User not found');
            }

            await WalletTransaction.create([{
                userId: payment.userId,
                type: 'PAYMENT',
                amount: payment.amount,
                description: `Wallet top-up via Chapa: ${txRef}`,
            }], { session });

            await session.commitTransaction();
            session.endSession();

            return {
                success: true,
                message: 'Payment verified and wallet credited',
                amount: payment.amount,
                newBalance: user.walletBalance,
            };
        }

        // Chapa says not successful
        payment.status = 'FAILED';
        await payment.save({ session });

        await session.commitTransaction();
        session.endSession();

        return {
            success: false,
            message: 'Payment not successful',
            chapaStatus,
        };

    } catch (error) {
        await session.abortTransaction();
        session.endSession();
        throw error;
    }
};

export const getPaymentHistoryService = async (userId, limit = 10, page = 1) => {
    const skip = (page - 1) * limit;

    const payments = await Payment.find({ userId: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);

    const total = await Payment.countDocuments({ userId: userId });

    return {
        payments,
        pagination: {
            total,
            page,
            limit,
            pages: Math.ceil(total / limit)
        }
    };
};