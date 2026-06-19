import { query, validationResult } from 'express-validator';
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

export const validateGetTransactions = [
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 })
        .withMessage('Limit must be between 1 and 100'),
    query('page')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Page must be at least 1'),
    query('type')
        .optional()
        .isIn(['PAYMENT', 'TICKET_PURCHASE', 'WIN'])
        .withMessage('Invalid transaction type'),
    validate
];