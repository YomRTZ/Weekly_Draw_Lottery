import validator from 'validator';

export const validateEmail = (email) => {
    if (!email) return false;
    const sanitized = email.trim().toLowerCase();
    return validator.isEmail(sanitized);
};

export const validateOtp = (otp) => {
    if (!otp) return false;
    const sanitized = otp.toString().trim();
    return validator.isNumeric(sanitized) && sanitized.length === 6;
};

export const validatePassword = (password) => {
    if (!password || password.length < 8) return false;
    return {
        isValid: validator.isStrongPassword(password, {
            minLength: 8,
            minLowercase: 1,
            minUppercase: 1,
            minNumbers: 1,
            minSymbols: 0
        }),
        errors: []
    };
};

export const validatePhone = (phone) => {
    if (!phone) return false;
    return validator.isMobilePhone(phone);
};

export const validateUrl = (url) => {
    if (!url) return false;
    return validator.isURL(url);
};

export default {
    validateEmail,
    validateOtp,
    validatePassword,
    validatePhone,
    validateUrl
};