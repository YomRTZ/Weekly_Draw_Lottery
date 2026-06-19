import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    txRef: {
      type: String,
      required: true,
      unique: true, 
      index: true,  
    },

    amount: {
      type: Number,
      required: true,
    },

    status: {
      type: String,
      enum: ["PENDING", "SUCCESS", "FAILED"],
      default: "PENDING",
    },

    chapaRef: String,
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);