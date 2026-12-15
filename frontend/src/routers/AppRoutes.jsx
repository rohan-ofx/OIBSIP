
import { Routes, Route } from "react-router-dom";

import Home from "../pages/Home.jsx";
import Login from "../pages/auth/Login.jsx";
import Register from "../pages/auth/Register.jsx";
import ForgotPassword from "../pages/auth/ForgotPassword.jsx";
import ResetPassword from "../pages/auth/ResetPassword.jsx";
import VerifyEmail from "../pages/auth/VerifyEmail.jsx";

import Menu from "../pages/Menu.jsx";
import PizzaDetails from "../pages/PizzaDetails.jsx";
import CustomPizza from "../pages/CustomePizza.jsx";
import Cart from "../pages/Cart.jsx";
import Checkout from "../pages/Checkout.jsx";
import MyOrders from "../pages/MyOrder.jsx";

import AdminLogin from "../pages/admin/AdminLogin.jsx";
import AdminDashboard from "../pages/admin/AdminDashboard.jsx";
import AdminOrders from "../pages/admin/AdminOrders.jsx";
import AdminPizzas from "../pages/admin/AdminPizzas.jsx";
import AdminInventory from "../pages/admin/Inventory.jsx";

import ProtectedRoute from "../components/ProtectedRoute.jsx";

function AppRoutes() {
    return (
        <Routes>

            {/* Public Routes */}
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />

            <Route path="/menu" element={<Menu />} />
            <Route path="/pizza/:id" element={<PizzaDetails />} />
            <Route path="/custom-pizza" element={<CustomPizza />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/my-orders" element={<MyOrders />} />

            <Route path="/admin/login" element={<AdminLogin />} />
            <Route element={<ProtectedRoute allowedRole="admin" />}>

                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/orders" element={<AdminOrders />} />
                <Route path="/admin/pizzas" element={<AdminPizzas />} />
                <Route path="/admin/inventory" element={<AdminInventory />} />

            </Route>

        </Routes>
    );
}

export default AppRoutes;
