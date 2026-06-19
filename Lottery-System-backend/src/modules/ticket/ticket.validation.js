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

export const validateBuyTicket = [
    body('drawId')
        .optional()
        .isMongoId()
        .withMessage('Invalid draw ID'),
    body('quantity')
        .optional()
        .isInt({ min: 1 })
        .withMessage('Quantity must be an integer >= 1'),
    validate
];

export const validateGetTicketById = [
    param('id')
        .isMongoId()
        .withMessage('Invalid ticket ID'),
    validate
];

export const validateGetMyTickets = [
    query('drawId')
        .optional()
        .isMongoId()
        .withMessage('Invalid draw ID'),
    validate
];