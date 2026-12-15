import ApiError from "../utils/ApiError.js";
import asyncHandler from "../utils/asyncHandler.js";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

const verifyJWT = asyncHandler(async(req, res, next) => {
    const authHeader = req.headers.authorization

    if(!authHeader || !authHeader.startsWith("Bearer")){
        throw new ApiError(
            401,
            "Access token is required"
        );
    }

    const accessToken = authHeader.split(" ")[1];

    let decodedToken;

try {
    decodedToken = jwt.verify(
        accessToken,
        process.env.ACCESS_TOKEN_SECRET
    );
} catch (error) {
    if (error.name === "TokenExpiredError") {
        throw new ApiError(401, "Access token expired");
    }

    throw new ApiError(401, "Invalid access token");
}

    const user = await User.findById(decodedToken.id).select(
        "-password -refreshToken"
    );

    if(!user){
        throw new ApiError(
            401,
            "Invalid access token"
        );
    }

    req.user = user;

    next();
})

const authorizeRoles = (...roles) => {
    return(req, res, next)=>{
        if(!roles.includes(req.user.role)){
            throw new ApiError(
                403,
                "You are not authorized"
            );
        }
        next();
    }
}

export {verifyJWT, authorizeRoles};
