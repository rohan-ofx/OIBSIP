import express from "express";
import {
    createPaymentOrder,
    verifyPayment
} from "../controllers/payment.controller.js";

import {
    verifyJWT
} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/create-order", verifyJWT, createPaymentOrder);

router.post("/verify-payment", verifyJWT, verifyPayment);

export default router;