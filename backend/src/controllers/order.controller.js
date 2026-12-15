
import Order from "../models/order.model.js";
import Pizza from "../models/pizza.model.js";
import Inventory from "../models/inventory.model.js";
import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";

const allowedCategories = ["base", "sauce", "cheese", "vegetable"];

const createOrder = asyncHandler(async (req, res) => {
    const { items, deliveryAddress, paymentMethod } = req.body;

    // Check whether items array is valid
    if (!items || !Array.isArray(items) || items.length === 0) {
        throw new ApiError(
            400,
            "At least one pizza item is required"
        );
    }
    if (!deliveryAddress || !paymentMethod) {
    throw new ApiError(
        400,
        "Delivery address and payment method are required"
    );
    
}
    const {
    fullName,
    mobileNumber,
    flatNo,
    houseAddress,
    street,
    pincode
} = deliveryAddress;

if (
    !fullName?.trim() ||
    !mobileNumber?.trim() ||
    !flatNo?.trim() ||
    !houseAddress?.trim() ||
    !street?.trim() ||
    !pincode?.trim()
) {
    throw new ApiError(
        400,
        "All delivery address fields are required"
    );
}

if (!["COD", "ONLINE"].includes(paymentMethod)) {
    throw new ApiError(
        400,
        "Invalid payment method"
    );
}

    const userId = req.user._id;
    const orderItems = [];

    // Process every item
    for (const item of items) {

        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
            throw new ApiError(
                400,
                "Quantity must be a positive integer"
            );
        }

        // REGULAR PIZZA
        if (item.type === "regular") {

            if (!item.pizzaId || !mongoose.Types.ObjectId.isValid(item.pizzaId)) {
                throw new ApiError(
                    400,
                    "Valid pizza ID is required"
                );
            }

            const pizza = await Pizza.findById(item.pizzaId);

            if (!pizza) {
                throw new ApiError(
                    404,
                    "Pizza not found"
                );
            }

            if (!pizza.isAvailable) {
                throw new ApiError(
                    400,
                    `${pizza.name} is currently unavailable`
                );
            }

            orderItems.push({
                pizzaName: pizza.name,
                pizzaId: pizza._id,
                price: pizza.price,
                quantity: item.quantity
            });
        }

        // CUSTOM PIZZA
        else if (item.type === "custom") {

            const { base, sauce, cheese, vegetables } = item;

            if (
                  typeof base !== "string" ||
                  typeof sauce !== "string" ||
                   typeof cheese !== "string" ||
                  !base.trim() ||
                  !sauce.trim() ||
                   !cheese.trim()
) {
    throw new ApiError(
        400,
        "Base, sauce and cheese must be valid strings"
    );
}

const normalizedBase = base.trim();
const normalizedSauce = sauce.trim();
const normalizedCheese = cheese.trim();

            if (!base || !sauce || !cheese) {
                throw new ApiError(
                    400,
                    "Base, sauce and cheese are required"
                );
            }

            if (!Array.isArray(vegetables)) {
                throw new ApiError(
                    400,
                    "Vegetables must be an array"
                );
            }

            const selectedIngredients = [
                { name: normalizedBase, category: "base" },
                { name: normalizedSauce, category: "sauce" },
                { name: normalizedCheese, category: "cheese" },
                ...vegetables.map(name => ({
                    name,
                    category: "vegetable"
                }))
            ];

            let customPizzaPrice = 0;

            for (const ingredient of selectedIngredients) {

                if (!allowedCategories.includes(ingredient.category)) {
                    throw new ApiError(
                        400,
                        "Invalid ingredient category"
                    );
                }

                const inventoryItem = await Inventory.findOne({
                    name: ingredient.name,
                    category: ingredient.category
                });

                if (!inventoryItem) {
                    throw new ApiError(
                        404,
                        `${ingredient.name} not found in inventory`
                    );
                }

                if (inventoryItem.quantity < item.quantity) {
                    throw new ApiError(
                        400,
                        `${ingredient.name} is out of stock`
                    );
                }

                customPizzaPrice += inventoryItem.price;
            }

            orderItems.push({
                pizzaName: "Custom Pizza",
                pizzaId: null,
                base: normalizedBase,
                sauce: normalizedSauce,
                cheese: normalizedCheese,
                vegetables: vegetables.map(name => name.trim()),
                price: customPizzaPrice,
                quantity: item.quantity
            });
        }

        else {
            throw new ApiError(
                400,
                "Invalid pizza type. Use regular or custom"
            );
        }
    }

    // Calculate total order amount
    let totalAmount = 0;

    for (const item of orderItems) {
        totalAmount += item.price * item.quantity;
    }

    // Create order
    const order = await Order.create({
        user: userId,
        items: orderItems,
        totalAmount,
        deliveryAddress,
        paymentMethod,
        paymentStatus: "pending",
        orderStatus: paymentMethod ==="COD"
        ? "Order Received"
        : "Pending Payment"

    });

    return res.status(201).json(
        new ApiResponse(
            201,
            order,
            "Order created successfully"
        )
    );
});

const getAllOrders = asyncHandler(async(req,res)=>{
    const orders = await Order.find()
        .populate("user", "name email")
        .sort({createdAt: -1});

        return res.status(200).json(
            new ApiResponse(
                200,
                orders,
                "All orders fetched successfully"
            )
        )    
});

const getMyOrders = asyncHandler(async(req,res)=>{
    const userId = req.user._id;
    const orders = await Order.find({
        user:userId
    }).sort({createdAt: -1});

    return res.status(200).json(
        new ApiResponse(
            200,
            orders,
            "your orders fetched successfully"
        )
    );
});

const updateOrderStatus = asyncHandler(async(req,res)=>{
    const { id} = req.params;
    const{orderStatus} = req.body;

    if(!mongoose.Types.ObjectId.isValid(id)){
        throw new ApiError(
            400,
            "Invalid order ID"
        );
    }
    const allowedStatues = [
    "Order Received",
    "In Kitchen",
    "Sent to Delivery"
];

    if(!allowedStatues.includes(orderStatus)){
        throw new ApiError(
            400,
            "Invalid order status"
        );
    }
    const order = await Order.findByIdAndUpdate(
        id,
        {
            $set:{
                orderStatus
            }
        },
        {
            new : true,
            runValidators: true
        }
    );

    if(!order){
        throw new ApiError(
            404,
            "order not found"
        );
    }
    const io = req.app.get("io")
    io.to(order.user.toString()).emit("Order-status-updated",{
        orderId : order._id,
        orderStatus: order.orderStatus
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            order,
            "Order status updated successfully"
        )
    );
});

export {
    createOrder,
    getAllOrders,
    updateOrderStatus,
    getMyOrders
};
