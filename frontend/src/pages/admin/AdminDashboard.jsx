
import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../../services/api.js";
import "./AdminDashboard.css";

function AdminDashboard() {

    const navigate = useNavigate();

    const [stats, setStats] = useState({
        totalOrders: 0,
        totalUsers: 0,
        totalPizzas: 0,
        lowStockItems: 0
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");
        navigate("/admin/login");
    };

    const fetchDashboardStats = async () => {
        try {
            setError("");

            const [ordersResponse,usersResponse, pizzasResponse, inventoryResponse] =
                await Promise.all([
                    api.get("/orders"),
                    api.get("/auth/users"),
                    api.get("/pizzas"),
                    api.get("/inventory")
                ]);

            const orders = ordersResponse.data.data;
            const users = usersResponse.data.data;
            const pizzas = pizzasResponse.data.data;
            const inventory = inventoryResponse.data.data;

            const lowStockCount = inventory.filter(
                (item) => item.quantity <= item.lowStockThreshold
            ).length;

            setStats({
                totalOrders: orders.length,
                totalUsers: users.length,
                totalPizzas: pizzas.length,
                lowStockItems: lowStockCount
            });

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to load dashboard statistics"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardStats();
    }, []);

    return (
        <div className="admin-dashboard">

            <aside className="admin-sidebar">
                <h2>Pizza Admin</h2>

                <nav>
                    <button onClick={() => navigate("/admin/dashboard")}>
                        Dashboard
                    </button>

                    <button onClick={() => navigate("/admin/orders")}>
                        Manage Orders
                    </button>

                    <button onClick={() => navigate("/admin/pizzas")}>
                        Manage Pizzas
                    </button>

                    <button onClick={() => navigate("/admin/inventory")}>
                        Inventory
                    </button>

                    <button
                        className="admin-logout-btn"
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </nav>
            </aside>

            <main className="admin-main">

                <header className="admin-header">
                    <h1>Dashboard</h1>
                    <p>Welcome, Admin!</p>
                </header>

                {error && <p className="inventory-error">{error}</p>}

                <section className="admin-stats">

                    <div className="stat-card">
                        <h3>Total Orders</h3>
                        <h2>{loading ? "..." : stats.totalOrders}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Total Users</h3>
                        <h2>{loading ? "..." : stats.totalUsers}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Total Pizzas</h3>
                        <h2>{loading ? "..." : stats.totalPizzas}</h2>
                    </div>

                    <div className="stat-card">
                        <h3>Low Stock Items</h3>
                        <h2>{loading ? "..." : stats.lowStockItems}</h2>

                    </div>
                </section>

            </main>

        </div>
    );
}

export default AdminDashboard;
