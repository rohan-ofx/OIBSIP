import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import authRouter from "./routers/auth.routes.js";
import pizzaRouter from "./routers/pizza.routers.js";
import inventoryRouter from "./routers/inventory.routes.js";
import orderRouter from "./routers/order.routes.js"
import paymentRouter from "./routers/payment.routes.js"

const app = express();

app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}));
app.use(express.json());
app.use(cookieParser());

app.use("/api/v1/auth" , authRouter);
app.use("/api/v1/pizzas", pizzaRouter); 
app.use("/api/v1/inventory", inventoryRouter);
app.use("/api/v1/orders", orderRouter);
app.use("/api/v1/payments", paymentRouter);

app.get("/", (req,res)=>{
    res.send("Pizza Delivery API is running");
});

export default app;