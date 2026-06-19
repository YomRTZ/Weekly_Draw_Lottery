import * as paymentService from './payment.service.js';

export const createPayment = async (req, res) => {
    try {
        const { amount } = req.body;

        const result = await paymentService.createPaymentService(
            req.user._id,
            amount,
            req.user.email,
            req.ip,
            req.get('user-agent')
        );

        return res.json({
            success: true,
            checkout_url: result.checkout_url,
            txRef: result.txRef,
            paymentId: result.payment._id
        });

    } catch (error) {
        console.error('Create payment error:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Payment initiation failed'
        });
    }
};

export const chapaWebhook = async (req, res) => {
    try {
        const webhookData = req.method === 'GET' ? req.query : req.body;

        const result = await paymentService.handleWebhookService(
            webhookData,
            req.ip,
            req.get('user-agent')
        );

        return res.status(200).json({ 
            success: true, 
            ...result 
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};
export const verifyPayment = async (req, res) => {
    try {
        const result = await paymentService.verifyPaymentService(req.params.tx_ref);

        return res.json(result);

    } catch (error) {
        console.error('Verify payment error:', error);
        return res.status(500).json({
            success: false,
            message: error.message || 'Verification failed'
        });
    }
};

export const getPaymentHistory = async (req, res) => {
    try {
        const limit = parseInt(req.query.limit) || 10;
        const page = parseInt(req.query.page) || 1;

        const result = await paymentService.getPaymentHistoryService(
            req.user._id,
            limit,
            page
        );

        return res.json({
            success: true,
            ...result
        });

    } catch (error) {
        console.error('Get payment history error:', error);
        return res.status(500).json({
            success: false,
            message: 'Failed to get payment history'
        });
    }
};