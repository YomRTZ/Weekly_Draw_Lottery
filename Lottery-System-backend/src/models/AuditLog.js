import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        enum: [
            'DRAW_CREATED',
            'DRAW_RUN',
            'DRAW_COMPLETED',
            'TICKET_PURCHASED',
            'WALLET_CREDITED',
            'WALLET_DEBITED'
        ],
        required: true
    },
    details: {
        type: mongoose.Schema.Types.Mixed,
        required: true
    },
    ip: String,
    userAgent: String,
    timestamp: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

auditLogSchema.index({ userId: 1, action: 1, timestamp: -1 });

export default mongoose.model("AuditLog", auditLogSchema);