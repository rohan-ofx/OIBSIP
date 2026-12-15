import express from "express"
 import { getAllPizzas, getPizzaById, createPizza,updatePizza,deletePizza } from "../controllers/pizza.controller.js";
import { authorizeRoles, verifyJWT } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", getAllPizzas);
router.get("/:id", getPizzaById);
router.post("/createpizza", verifyJWT,authorizeRoles("admin"), createPizza);
router.patch("/:id", verifyJWT, authorizeRoles("admin"), updatePizza);
router.delete("/:id", verifyJWT, authorizeRoles("admin"),deletePizza);

export default router;