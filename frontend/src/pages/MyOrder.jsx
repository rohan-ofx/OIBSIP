
import { useEffect, useState } from "react";
import api from "../services/api.js";
import "./MyOrder.css";

function MyOrders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchMyOrders = async () => {
        try {
            const response = await api.get("/orders/my-orders");

            setOrders(response.data.data);
        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMyOrders();
    }, []);

    if (loading) {
        return <h2>Loading your orders...</h2>;
    }

    return (
        <div className="my-orders-page">

            <h1>My Orders</h1>

            {orders.length === 0 ? (
                <div className="empty-orders">
                    <h2>No Orders Yet</h2>
                    <p>Your delicious pizza orders will appear here.</p>
                </div>
            ) : (

                <div className="orders-container">

                    {orders.map((order) => (

                        <div className="order-card" key={order._id}>

                            <div className="order-header">
                                <h3>Order #{order._id.slice(-6)}</h3>

                                <span className="order-status">
                                    {order.orderStatus}
                                </span>
                            </div>

                            <div className="order-items">

                                {order.items.map((item, index) => (

                                    <div className="order-item" key={index}>
                                        <div>
                                            <h4>{item.pizzaName || "Custom Pizza"}</h4>
                                            <p>Quantity: {item.quantity}</p>
                                        </div>

                                        <p>₹{item.price * item.quantity}</p>
                                    </div>

                                ))}

                            </div>

                            <div className="order-footer">
                                <span>Payment: {order.paymentMethod}</span>

                                <h3>Total: ₹{order.totalAmount}</h3>
                            </div>

                        </div>

                    ))}

                </div>

            )}

        </div>
    );
}

export default MyOrders;
