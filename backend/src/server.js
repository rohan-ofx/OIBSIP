import http from "http";
import { Server } from "socket.io";
import dotenv from "dotenv";
import checkLowStock from "./jobs/lowStockAlert.js";

dotenv.config();

import app from "./app.js"
import connectDB from "./config/database.js";
import User from "./models/user.model.js";

const server = http.createServer(app)

const io = new Server(server, {
    cors : {
        origin : "http://localhost:5173",
        credentials:true
    }
});

io.use(async(socket,next) => {
    try{
        const token = socket.handshake.auth.token;
        if(!token){
            return next(
                new Error(
                    "Access token is required"
                )
            );
        }

        const decodedToken = jwt.verify(
            token,
            process.env.ACCESS_TOKEN_SECRET
        );

        const user =  await User.findById(decodedToken.id).select(
            "-password  -refreshToken"
        );
        if(!user){
            return next(
                new Error(
                    "Invalid access token"
                )
            );

        }
        socket.user = user;
        next();
    } catch(error){
        next(new Error(
            "Invalid or expire access token"
        ))
    }
});

app.set("io",io)
io.on("connection",(socket) => {
    console.log("User connected :", socket.id);
    socket.join(socket.user._id.toString());
    socket.on("disconnect", () => {
        console.log("User disconnected:", socket.id);
    });
});

const PORT = process.env.port || 5000;

const startServer =  async() =>{
    try{
        await connectDB();
        checkLowStock.start();

        server.listen(PORT, ()=>{
            console.log(`Server Running on port ${PORT}`);
        });
    } catch (error){
        console.error("Server startup failed :", error.message);
        process.exit(1);
    }
};

startServer();