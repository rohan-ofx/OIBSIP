import mongoose from "mongoose";
import razorpay from "../config/razorpay.js";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import Order from "../models/order.model.js";
import crypto from "crypto"
import Inventory from "../models/inventory.model.js";

const createPaymentOrder = asyncHandler(async(req , res)=>{
    const {orderId} = req.body;

    if(!orderId){
        throw new ApiError(
            400,
            "Order id is required"
        )
    };

    const order = await Order.findOne({
        _id : orderId,
        user:req.user._id
    });

    if(!order){
        throw new ApiError(
            404,
            "Order not found"
        );
    }

    if(order.paymentStatus !=="pending"){
        throw new ApiError(
            400,
            "Order is already paid or processed"
        );
    }

    const options = {
        amount : Math.round(order.totalAmount*100),
        currency : "INR",
        receipt : order._id.toString()
    };
    const razorpayOrder = await razorpay.orders.create(options);
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

     return res.status(200).json(
        new ApiResponse(
            200,
            {
                ...razorpayOrder,
                key:process.env.RAZORPAY_KEY_ID
            },
            "Payment order created successfully"
        )
    );
})
const verifyPayment = asyncHandler(async (req, res) => {
    const {
        orderId,
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
    } = req.body;

    if (
        !orderId ||
        !razorpay_order_id ||
        !razorpay_payment_id ||
        !razorpay_signature
    ) {
        throw new ApiError(400, "All payment details are required");
    }

    const order = await Order.findOne({
        _id: orderId,
        user: req.user._id
    });

    if (!order) {
        throw new ApiError(404, "Order not found");
    }

    if (order.paymentStatus !== "pending") {
        throw new ApiError(400, "Order is already processed");
    }

    if (order.razorpayOrderId !== razorpay_order_id) {
        throw new ApiError(400, "Invalid Razorpay order ID");
    }

    const generatedSignature = crypto
        .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest("hex");
        if (
    !/^[a-f0-9]{64}$/i.test(razorpay_signature) ||
    generatedSignature.length !== razorpay_signature.length
) {
    throw new ApiError(400, "Invalid payment signature");
}

    const isValidSignature = crypto.timingSafeEqual(
        Buffer.from(generatedSignature, "hex"),
        Buffer.from(razorpay_signature, "hex")
    );

    if (!isValidSignature) {
        throw new ApiError(400, "Payment verification failed");
    }

    const session = await mongoose.startSession();
    try{
        session.startTransaction();

const paymentOrder = await Order.findOne({
    _id: orderId,
    user: req.user._id,
    razorpayOrderId: razorpay_order_id,
    paymentStatus: "pending"
}).session(session);

if (!paymentOrder) {
    throw new ApiError(
        400,
        "Order already processed or not available"
    );
}

paymentOrder.razorpayPaymentId = razorpay_payment_id;
paymentOrder.razorpaySignature = razorpay_signature;

for (const item of paymentOrder.items) {

    if (item.pizzaId === null) {

        const ingredients = [
            { name: item.base, category: "base" },
            { name: item.sauce, category: "sauce" },
            { name: item.cheese, category: "cheese" },
            ...item.vegetables.map(name => ({
                name,
                category: "vegetable"
            }))
        ];

        for (const ingredient of ingredients) {

            const inventoryItem = await Inventory.findOneAndUpdate(
                {
                    name: ingredient.name,
                    category: ingredient.category,
                    quantity: { $gte: item.quantity }
                },
                {
                    $inc: { quantity: -item.quantity }
                },
                {
                    new: true,
                    session
                }
            );

            if (!inventoryItem) {
                throw new ApiError(
                    404,
                    `${ingredient.name} is unavailable or insufficient stock`
                );
            }
        }
    }
}

paymentOrder.paymentStatus = "paid";
paymentOrder.orderStatus = "Order Received";

await paymentOrder.save({ session });

await session.commitTransaction();

return res.status(200).json(
    new ApiResponse(
        200,
        paymentOrder,
        "Payment verified and order created successfully"
    )

    );

    }
    catch(error){
        await session.abortTransaction();
        throw error;
    }
    finally{
        await session.endSession();
    }

   

   
});
export {
    createPaymentOrder,
    verifyPayment
};