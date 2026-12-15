import mongoose from "mongoose";

const PizzaSchema = new mongoose.Schema(
    {
        name:{
            type:String,
            required:true,
            trim:true
        },
        description:{
            type:String,
            required:true,
            trim:true
        },
        price:{
            type:Number,
            required:true,
            min:0
        },
        image:{
            type:String,
            required:true
        },
        isAvailable:{
            type:Boolean,
            default:true
        },
        category:{
            type: String,
            enum: ["Veg" , "Non-Veg"],
            required:true
        }
    },
    {
        timestamps: true
    }
);
const Pizza = mongoose.model("Pizza", PizzaSchema);

export default Pizza;