import { body, param, query, validationResult } from 'express-validator';

// Validation middleware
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

// Create draw validation
export const validateCreateDraw = [
    validate
];

// Run draw validation
export const validateRunDraw = [
    validate
];

// Get draw history validation
export const validateGetDrawHistory = [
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

// Get draw by ID validation
export const validateGetDrawById = [
    param('id')
        .isMongoId()
        .withMessage('Invalid draw ID'),
    validate
];