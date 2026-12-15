import express from "express";
import { createOrder, getAllOrders,updateOrderStatus,getMyOrders } from "../controllers/order.controller.js";
import {authorizeRoles, verifyJWT} from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/" , verifyJWT, createOrder);
router.get("/", verifyJWT, authorizeRoles("admin"),getAllOrders);
router.patch("/:id/status", verifyJWT,authorizeRoles("admin"),updateOrderStatus);
router.get("/my-orders" , verifyJWT ,getMyOrders)

export default router;