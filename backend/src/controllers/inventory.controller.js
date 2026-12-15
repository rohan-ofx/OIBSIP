
import Inventory from "../models/inventory.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiResponse from "../utils/ApiResponse.js";
import ApiError from "../utils/ApiError.js";
import mongoose from "mongoose";

const allowedCategories = [
    "base",
    "sauce",
    "cheese",
    "vegetable"
];

// GET ALL INVENTORY
const getAllInventory = asyncHandler(async (req, res) => {

    const inventory = await Inventory.find();

    return res.status(200).json(
        new ApiResponse(
            200,
            inventory,
            "Inventory fetched successfully"
        )
    );
});

// CREATE INVENTORY
const createInventory = asyncHandler(async (req, res) => {

    const {
        name,
        category,
        quantity,
        lowStockThreshold,
        price
    } = req.body;

    // Required field validation
    if (
        name === undefined ||
        category === undefined ||
        quantity === undefined ||
        lowStockThreshold === undefined ||
        price === undefined
    ) {
        throw new ApiError(
            400,
            "All fields are required"
        );
    }

    // Name and category validation
    if (
        typeof name !== "string" ||
        typeof category !== "string" ||
        !name.trim() ||
        !category.trim()
    ) {
        throw new ApiError(
            400,
            "Valid name and category are required"
        );
    }

    // Price validation
    if (
        typeof price !== "number" ||
        !Number.isFinite(price) ||
        price < 0
    ) {
        throw new ApiError(
            400,
            "Price must be a valid non-negative number"
        );
    }

    const normalizedName = name.trim();
    const normalizedCategory = category.trim().toLowerCase();

    // Category validation
    if (!allowedCategories.includes(normalizedCategory)) {
        throw new ApiError(
            400,
            "Invalid inventory category"
        );
    }

    // Quantity validation
    if (
        !Number.isInteger(quantity) ||
        quantity < 0 ||
        !Number.isInteger(lowStockThreshold) ||
        lowStockThreshold < 0
    ) {
        throw new ApiError(
            400,
            "Quantity and low stock threshold must be non-negative integers"
        );
    }

    // Duplicate inventory check
    const existingItem = await Inventory.findOne({
        name: normalizedName,
        category: normalizedCategory
    });

    if (existingItem) {
        throw new ApiError(
            409,
            "Inventory item already exists"
        );
    }

    // Create inventory
    const inventory = await Inventory.create({
        name: normalizedName,
        category: normalizedCategory,
        quantity,
        lowStockThreshold,
        price
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            inventory,
            "Inventory item created successfully"
        )
    );
});

// UPDATE INVENTORY
const updateInventoryItem = asyncHandler(async (req, res) => {

    const { id } = req.params;

    // Validate MongoDB ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(
            400,
            "Invalid inventory ID"
        );
    }

    // Find inventory item
    const inventory = await Inventory.findById(id);

    if (!inventory) {
        throw new ApiError(
            404,
            "Inventory item not found"
        );
    }

    // Check empty request body
    if (
        !req.body ||
        typeof req.body !== "object" ||
        Array.isArray(req.body) ||
        Object.keys(req.body).length === 0
    ) {
        throw new ApiError(
            400,
            "At least one field is required"
        );
    }

    // Allowed fields
    const allowedFields = [
        "name",
        "category",
        "quantity",
        "lowStockThreshold",
        "price"
    ];

    // Reject unsupported fields
    const unsupportedFields = Object.keys(req.body).filter(
        field => !allowedFields.includes(field)
    );

    if (unsupportedFields.length > 0) {
        throw new ApiError(
            400,
            `Unsupported fields: ${unsupportedFields.join(", ")}`
        );
    }

    // Build update object
    const updateData = {};

    for (const field of allowedFields) {
        if (req.body[field] !== undefined) {
            updateData[field] = req.body[field];
        }
    }

    if (Object.keys(updateData).length === 0) {
        throw new ApiError(
            400,
            "No valid fields provided for update"
        );
    }

    // Name validation
    if (updateData.name !== undefined) {

        if (
            typeof updateData.name !== "string" ||
            !updateData.name.trim()
        ) {
            throw new ApiError(
                400,
                "Inventory name must be a valid non-empty string"
            );
        }

        updateData.name = updateData.name.trim();
    }

    // Category validation
    if (updateData.category !== undefined) {

        if (typeof updateData.category !== "string") {
            throw new ApiError(
                400,
                "Category must be a string"
            );
        }

        updateData.category = updateData.category.trim().toLowerCase();

        if (!allowedCategories.includes(updateData.category)) {
            throw new ApiError(
                400,
                "Invalid inventory category"
            );
        }
    }

    // Quantity validation
    if (
        updateData.quantity !== undefined &&
        (
            !Number.isInteger(updateData.quantity) ||
            updateData.quantity < 0
        )
    ) {
        throw new ApiError(
            400,
            "Quantity must be a non-negative integer"
        );
    }

    // Low stock threshold validation
    if (
        updateData.lowStockThreshold !== undefined &&
        (
            !Number.isInteger(updateData.lowStockThreshold) ||
            updateData.lowStockThreshold < 0
        )
    ) {
        throw new ApiError(
            400,
            "Low stock threshold must be a non-negative integer"
        );
    }

    // Price validation
    if (
        updateData.price !== undefined &&
        (
            typeof updateData.price !== "number" ||
            !Number.isFinite(updateData.price) ||
            updateData.price < 0
        )
    ) {
        throw new ApiError(
            400,
            "Price must be a valid non-negative number"
        );
    }

    // Determine final name and category
    const finalName =
        updateData.name !== undefined
            ? updateData.name
            : inventory.name;

    const finalCategory =
        updateData.category !== undefined
            ? updateData.category
            : inventory.category;

    // Check duplicate inventory
    const duplicateItem = await Inventory.findOne({
        _id: { $ne: id },
        name: finalName,
        category: finalCategory
    });

    if (duplicateItem) {
        throw new ApiError(
            409,
            "Inventory item already exists"
        );
    }

    // Update inventory in database
    const updatedInventory = await Inventory.findByIdAndUpdate(
        id,
        {
            $set: updateData
        },
        {
            new: true,
            runValidators: true
        }
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            updatedInventory,
            "Inventory updated successfully"
        )
    );
});

export {
    getAllInventory,
    createInventory,
    updateInventoryItem
};
