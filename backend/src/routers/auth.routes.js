
import express from "express";

import {
    registerUser,
    resendEmailOTP,
    verifyEmailOTP,
    loginUser,
    refreshAccessToken,
    logoutUser,
    forgotPassword,
    resetPassword,
    getAllUsers
} from "../controllers/auth.controller.js";

import { verifyJWT, authorizeRoles } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-email", verifyEmailOTP);
router.post("/resend-email-otp", resendEmailOTP);
router.post("/login", loginUser);
router.post("/refresh-token", refreshAccessToken);
router.post("/logout", logoutUser);
router.post("/forgot-password", forgotPassword);
router.patch("/reset-password/:token", resetPassword);

router.get("/users", verifyJWT, authorizeRoles("admin"), getAllUsers);

export default router;
