import { body, param, query, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            errors: errors.array()
        });
    }
    next();
};

export const validateCreatePayment = [
    body('amount')
        .isInt({ min: 10, max: 10000 })
        .withMessage('Amount must be between 10 and 10000 ETB'),
    validate
];

export const validateVerifyPayment = [
    param('tx_ref')
        .notEmpty()
        .withMessage('Transaction reference is required'),
    validate
];

export const validateGetPaymentHistory = [
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be at least 1'),
    validate
];