
import express from "express";

import {
    getAllInventory,
    createInventory,
    updateInventoryItem
} from "../controllers/inventory.controller.js";

import {
    verifyJWT,
    authorizeRoles
} from "../middlewares/auth.middleware.js"

const router = express.Router();

// Get all inventory (Admin only)
router.get(
    "/",
    verifyJWT,
    authorizeRoles("admin"),
    getAllInventory
);

// Create inventory (Admin only)
router.post(
    "/",
    verifyJWT,
    authorizeRoles("admin"),
    createInventory
);

// Update inventory (Admin only)
router.patch(
    "/:id",
    verifyJWT,
    authorizeRoles("admin"),
    updateInventoryItem
);

export default router;
