import mongoose from "mongoose";

const walletTransactionSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    type: {
      type: String,
      enum: ["PAYMENT", "TICKET_PURCHASE", "WIN"],
    },

    amount: {
      type: Number,
      required: true,
    },

    description: String,
  },
  { timestamps: true }
);

export default mongoose.model("WalletTransaction",walletTransactionSchema);