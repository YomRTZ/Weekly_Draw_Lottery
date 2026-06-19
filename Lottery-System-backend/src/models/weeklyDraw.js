import mongoose from "mongoose";

const weeklyDrawSchema = new mongoose.Schema(
  {
    weekNumber: {
      type: Number,
      required: true,
    },
   year:{ type: Number,
      required: true},
    startDate: {
      type: Number,
      required: true,
    },
    endDate:{
     type: Number,
      required: true,
    },
    winningNumber: {
      type: String,
    },

    totalRevenue: {
      type: Number,
      default: 0,
    },

    prizePool: {
      type: Number,
      default: 0,
    },

    winnersCount: {
      type: Number,
      default: 0,
    },

    payoutPerWinner: {
      type: Number,
      default: 0,
    },

    status: {
      type: String,
      enum: ["ACTIVE", "COMPLETED"],
      default: "ACTIVE",
    },
    winningTicketId:{
      type:mongoose.Schema.Types.ObjectId,
      ref:"Ticket"
    },
    winnerUserId:{
       type:mongoose.Schema.Types.ObjectId,
       ref:"User"
    },
    totalTicketNumber:{
      type:Number,
      default: 0,
    }
  },
  { timestamps: true }
);

export default mongoose.model("WeeklyDraw", weeklyDrawSchema);