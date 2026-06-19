import mongoose from "mongoose"

const ticketsSchema=mongoose.Schema({
     userId:{
     type:mongoose.Schema.Types.ObjectId,
     ref:"User",
     required:true
    },
    drawId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"DrawWeek",
        required:true,
    },
    ticketNumber:{
        type:String,
        required:true,
    },
    price:{
        type:Number,
        default:100
    },
    purchaseDate:{
        type:Date
    },
    status: {
      type: String,
      enum: ["PENDING", "WON", "LOST"],
      default: "PENDING",
    },
},{timestamps:true});
// protect duplicate ticket number in one draw
ticketsSchema.index(
    {drawId:1,ticketNumber:1},
    {unique:true}
);
export default mongoose.model("Ticket",ticketsSchema)