
import mongoose from "mongoose";

const orderSchema = new mongoose.Schema(
    {
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        items: [
            {
                pizzaName: {
                    type: String,
                    required: true,
                    trim: true
                },

                pizzaId: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Pizza",
                    default: null
                },

                base: {
                    type: String,
                    default: null
                },

                sauce: {
                    type: String,
                    default: null
                },

                cheese: {
                    type: String,
                    default: null
                },

                vegetables: {
                    type: [String],
                    default: []
                },

                price: {
                    type: Number,
                    required: true,
                    min: 0
                },

                quantity: {
                    type: Number,
                    required: true,
                    min: 1
                }
            }
        ],

        totalAmount: {
            type: Number,
            required: true,
            min: 0
        },

        paymentStatus: {
            type: String,
            enum: ["pending", "paid", "failed"],
            default: "pending"
        },

        orderStatus: {
            type: String,
            enum: [
                "Pending Payment",
                "Order Received",
                "In Kitchen",
                "Sent to Delivery"
            ],
            default: "Pending Payment"
        },

        razorpayOrderId: {
            type: String,
            default: null
        },

        razorpayPaymentId: {
            type: String,
            default: null
        },

        razorpaySignature: {
            type: String,
            default: null
        },
        deliveryAddress:{
            fullName:{
                type:String,
                required:true
            },
            mobileNumber:{
                type:String,
                required:true
            },
            flatNo:{
                type:String,
                required:true
            },
            houseAddress:{
                type:String,
                required:true
            },
            street:{
                type:String,
                required:true
            },

            pincode:{
                type:String,
                required:true
            }
        },

        paymentMethod:{
            type:String,
            enum:["COD", "ONLINE"],
            required:true
        }
    },
    {
        timestamps: true
    }
);

const Order = mongoose.model("Order", orderSchema);

export default Order;
