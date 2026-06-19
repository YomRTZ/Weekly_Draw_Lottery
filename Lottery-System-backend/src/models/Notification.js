import mongoose from "mongoose"

const notificationSchema=mongoose.Schema({
   userId:{
    type:mongoose.Schema.Types.ObjectId,
    ref:"User",
    required:true
   },
   title:String,
   message:String,
   isRead:{
    type:Boolean,
    default:false
   }
},{timestamps: true});

export default mongoose.Model("Notification",notificationSchema);