import mongoose from "mongoose";

const inventorySchema = new mongoose.Schema(
    {
        name:{
            type:String,
            required: true,
            trim: true
        },
        category:{
            type: String,
            required:true,
            enum: ["base", "sauce","cheese", "vegetable"]
        },
        quantity: {
            type: Number,
            required: true,
            min: 0,
            default: 0
        },
        price: {
            type: Number,
            required:true,
            min:0
        },
        lowStockThreshold: {
            type: Number,
            required: true,
            min: 0,
            default: 20
        }
    },
    {
        timestamps: true
    }
);

inventorySchema.index(
    {name: 1, category: 1},
    {unique: true}
);

const Inventory = mongoose.model("Inventory", inventorySchema);

export default Inventory;