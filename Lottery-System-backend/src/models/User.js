import mongoose from "mongoose";

const userSchema = mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
        index: true
    },
    role: {
        type: String,
        enum: ["Customer", "Admin"],
        default: "Customer"
    },
    walletBalance: {
        type: Number,
        default: 0,
        min: 0
    },
    status: {
        type: String,
        enum: ["ACTIVE", "SUSPENDED", "INACTIVE"],
        default: "ACTIVE"
    },
    emailVerified: {
        type: Boolean,
        default: false
    },
    tokenVersion: {
        type: Number,
        default: 1
    },
    lastLogin: {
        type: Date,
        default: null
    },
    lastIP: {
        type: String,
        default: null
    },
    lastActivity: {
        type: Date,
        default: null
    },
    loginCount: {
        type: Number,
        default: 0
    },
    failedLoginAttempts: {
        type: Number,
        default: 0
    },
    lockUntil: {
        type: Date,
        default: null
    }
}, { timestamps: true });

// Indexes
userSchema.index({ role: 1 });
userSchema.index({ email: 1, status: 1 });
userSchema.index({ createdAt: 1 });

// Instance methods
userSchema.methods.incrementLoginCount = function() {
    this.loginCount += 1;
    this.lastLogin = new Date();
    return this.save();
};

userSchema.methods.updateLastIP = function(ip) {
    this.lastIP = ip;
    this.lastActivity = new Date();
    return this.save();
};

export default mongoose.model("User", userSchema);