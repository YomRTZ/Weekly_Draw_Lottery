import mongoose from "mongoose";

const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
        index: true
    },
    otp: {
        type: String,
        required: true,
        minlength: 6,
        maxlength: 6
    },
    expiresAt: {
        type: Date,
        required: true,
        index: { expires: 0 }
    },
    isUsed: {
        type: Boolean,
        default: false,
        index: true
    },
    attempts: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    failedAttempts: {
        type: Number,
        default: 0,
        min: 0,
        max: 5
    },
    lockUntil: {
        type: Date,
        default: null
    },
    ipAddress: {
        type: String,
        index: true
    },
    userAgent: {
        type: String
    },
    verifiedAt: {
        type: Date,
        default: null
    },
    requestHistory: {
        type: [Date],
        default: []
    }
}, {
    timestamps: true
});

// Compound indexes for performance
otpSchema.index({ email: 1, isUsed: 1, expiresAt: 1 });
otpSchema.index({ createdAt: 1 }, { expireAfterSeconds: 3600 * 24 });

// Method to check if OTP is expired
otpSchema.methods.isExpired = function() {
    return this.expiresAt < new Date();
};

// Method to check if OTP is locked
otpSchema.methods.isLocked = function() {
    return this.lockUntil && this.lockUntil > new Date();
};

// Method to increment failed attempts
otpSchema.methods.incrementFailedAttempts = async function() {
    this.failedAttempts += 1;
    if (this.failedAttempts >= 5) {
        this.lockUntil = new Date(Date.now() + 15 * 60 * 1000); 
    }
    return this.save();
};

export default mongoose.model("OTP", otpSchema);