import validator from 'validator';

/**
 * Validate email only
 */
export const validateEmailOnly = (req, res, next) => {
    const { email } = req.body;

    if (!email) {
        return res.status(400).json({
            success: false,
            message: 'Email is required'
        });
    }

    const sanitizedEmail = email.toLowerCase().trim();

    if (!validator.isEmail(sanitizedEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please enter a valid email address'
        });
    }

    req.body.email = sanitizedEmail;
    next();
};

/**
 * Validate OTP only
 */
export const validateOtpOnly = (req, res, next) => {
    const { otp } = req.body;

    if (!otp) {
        return res.status(400).json({
            success: false,
            message: 'OTP is required'
        });
    }

    const sanitizedOtp = otp.toString().trim();

    if (!validator.isNumeric(sanitizedOtp) || sanitizedOtp.length !== 6) {
        return res.status(400).json({
            success: false,
            message: 'OTP must be exactly 6 digits'
        });
    }

    req.body.otp = sanitizedOtp;
    next();
};

/**
 * Validate login (email + OTP)
 */
export const validateLogin = (req, res, next) => {
    const { email, otp } = req.body;

    // Validate email
    if (!email) {
        return res.status(400).json({
            success: false,
            message: 'Email is required'
        });
    }

    const sanitizedEmail = email.toLowerCase().trim();
    if (!validator.isEmail(sanitizedEmail)) {
        return res.status(400).json({
            success: false,
            message: 'Please enter a valid email address'
        });
    }

    // Validate OTP
    if (!otp) {
        return res.status(400).json({
            success: false,
            message: 'OTP is required'
        });
    }

    const sanitizedOtp = otp.toString().trim();
    if (!validator.isNumeric(sanitizedOtp) || sanitizedOtp.length !== 6) {
        return res.status(400).json({
            success: false,
            message: 'OTP must be exactly 6 digits'
        });
    }

    req.body.email = sanitizedEmail;
    req.body.otp = sanitizedOtp;
    next();
};

export default {
    validateEmailOnly,
    validateOtpOnly,
    validateLogin
};