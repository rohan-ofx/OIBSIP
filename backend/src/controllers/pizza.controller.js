import Pizza from "../models/pizza.model.js";
import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import mongoose from "mongoose";

const getAllPizzas = asyncHandler(async(req, res)=>{

    const pizzas = await Pizza.find({
        isAvailable: true
    });

    return res.status(200).json(
        new ApiResponse(
            200,
            pizzas,
            "Available pizzas fetched successfully"
        )
    );
});

const getPizzaById = asyncHandler(async(req, res)=>{
    const {id} = req.params;

    if(!mongoose.Types.ObjectId.isValid(id)){
        throw new ApiError(
            400,
            "Invalid pizza ID"
        );
    }

    const pizza = await Pizza.findById(id);

    if(!pizza || !pizza.isAvailable){
        throw new ApiError(
            404,
            "Pizza not found"
        );
    }
      return res.status(200).json(
        new ApiResponse(
            200,
            pizza,
            "Pizza fetched successfully"
        )
    );
})

const createPizza = asyncHandler(async(req, res)=>{

    const {name,description,price,image,category} = req.body;

    if(!name || !description || price === undefined || !image || !category){
        throw new ApiError(
            400,
            "All Fields are required"
        );
    }
    if(typeof price !=="number" || price <=0 || !Number.isFinite(price)){
        throw new ApiError(
            400,
            "Price must be a positive number"
        );
    }
    if(!["Veg", "Non-Veg"].includes(category)){
    throw new ApiError(400, "Invalid pizza category");
}
    const existingPizza = await Pizza.findOne({
        name: name.trim(),
        isAvailable: true
    });

    if(existingPizza){
        throw new ApiError(
            409,
            "Pizza Already exists"
        );
    }

    const pizza = await Pizza.create({
        name:name.trim(),
        description:description.trim(),
        price,
        image: image.trim(),
        category
    });

    return res.status(201).json(
        new ApiResponse(
            201,
            pizza,
            "Pizza created Successfully"
        )
    );
})

const updatePizza = asyncHandler(async(req, res)=>{
    const {id} = req.params;
    if(!mongoose.Types.ObjectId.isValid(id)){
        throw new ApiError(
            400,
            "Invalid pizza Id"
        );
    }
    const pizza = await Pizza.findById(id);

    if (!pizza) {
        throw new ApiError(404, "Pizza not found");
    }

    const allowedFields = [
        "name",
        "description",
        "price",
        "image",
        "category",
        "isAvailable"
    ];

    const updateData = {};

    for(const field of allowedFields){
        if(req.body[field]!==undefined){
            updateData[field] = req.body[field]
        }
    }
    if (Object.keys(updateData).length === 0) {
    throw new ApiError(400, "No valid fields provided");
}

if (
    updateData.price !== undefined &&
    (
        typeof updateData.price !== "number" ||
        !Number.isFinite(updateData.price) ||
        updateData.price <= 0
    )
) {
    throw new ApiError(400, "Price must be a positive number");
}
if (
    updateData.category !== undefined &&
    !["Veg", "Non-Veg"].includes(updateData.category)
) {
    throw new ApiError(400, "Invalid pizza category");
}
if (
    (updateData.name !== undefined &&
        (typeof updateData.name !== "string" || !updateData.name.trim())) ||

    (updateData.description !== undefined &&
        (typeof updateData.description !== "string" || !updateData.description.trim())) ||

    (updateData.image !== undefined &&
        (typeof updateData.image !== "string" || !updateData.image.trim()))
) {
    throw new ApiError(400, "Invalid or empty field value");
}
const updatedPizza = await Pizza.findByIdAndUpdate(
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
        updatedPizza,
        "Pizza updated successfully"
    )
);
})
const deletePizza = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
        throw new ApiError(400, "Invalid pizza ID");
    }
    const pizza = await Pizza.findById(id);

if (!pizza) {
    throw new ApiError(404, "Pizza not found");
}
pizza.isAvailable = false;

await pizza.save();
return res.status(200).json(
    new ApiResponse(
        200,
        pizza,
        "Pizza deleted successfully"
    )
);
});

export { getAllPizzas, getPizzaById, createPizza, updatePizza, deletePizza};