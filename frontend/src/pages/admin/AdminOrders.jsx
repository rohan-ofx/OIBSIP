
import { useEffect, useState } from "react";
import api from "../../services/api.js";
import "./AdminOrders.css";

function AdminOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingOrder, setUpdatingOrder] = useState(null);

    // Fetch all orders
    const fetchOrders = async () => {
        try {
            setError("");

            const response = await api.get("/orders");

            setOrders(response.data.data);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch orders"
            );
        } finally {
            setLoading(false);
        }
    };

    // Update order status
    const handleStatusChange = async (orderId, orderStatus) => {
        try {
            setUpdatingOrder(orderId);
            setError("");

            const response = await api.patch(
                `/orders/${orderId}/status`,
                { orderStatus }
            );

            // Update status in frontend
            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order._id === orderId
                        ? {
                            ...order,
                            orderStatus: response.data.data.orderStatus
                        }
                        : order
                )
            );

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to update order status"
            );

            await fetchOrders();
        } finally {
            setUpdatingOrder(null);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    if (loading) {
        return (
            <div className="admin-orders">
                <h2 className="order-loading">Loading orders...</h2>
            </div>
        );
    }

    return (
        <div className="admin-orders">

            <h1>Manage Orders</h1>

            {error && (
                <p className="order-error">
                    {error}
                </p>
            )}

            {orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (

                <div className="orders-container">

                    {orders.map((order) => (

                        <div
                            key={order._id}
                            className="order-card"
                        >

                            <h3>
                                Order ID: {order._id}
                            </h3>

                            <p>
                                Customer: {order.user?.name || "Unknown"}
                            </p>

                            <p>
                                Email: {order.user?.email || "N/A"}
                            </p>

                            <p>
                                Total: ₹{order.totalAmount}
                            </p>

                            <p>
                                Current Status: {order.orderStatus}
                            </p>

                            <label>
                                Update Status:
                            </label>

                            <select
                                value={order.orderStatus}
                                disabled={updatingOrder === order._id}
                                onChange={(e) =>
                                    handleStatusChange(
                                        order._id,
                                        e.target.value
                                    )
                                }
                            >
                                <option value="Order Received">
                                    Order Received
                                </option>

                                <option value="In Kitchen">
                                    In Kitchen
                                </option>

                                <option value="Sent to Delivery">
                                    Sent to Delivery
                                </option>

                            </select>

                            {updatingOrder === order._id && (
                                <p>Updating status...</p>
                            )}

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default AdminOrders;
