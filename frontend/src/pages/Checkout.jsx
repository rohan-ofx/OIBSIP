
import { useContext, useState } from "react";
import { CartContext } from "../context/CartContext.jsx";
import { useNavigate } from "react-router-dom";
import api from "../services/api.js";
import "./Checkout.css";

function Checkout() {
    const navigate = useNavigate();

    const { cartItem, totalPrice, clearCart } =
        useContext(CartContext);

    const [deliveryAddress, setDeliveryAddress] = useState({
        fullName: "",
        mobileNumber: "",
        flatNo: "",
        houseAddress: "",
        street: "",
        pincode: ""
    });

    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [loading, setLoading] = useState(false);

    // Handle address input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setDeliveryAddress((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Place Order
    const handlePlaceOrder = async () => {
        if (cartItem.length === 0) {
            alert("Your cart is empty");
            return;
        }

        const isAddressValid = Object.values(deliveryAddress).every(
            (value) => value.trim() !== ""
        );

        if (!isAddressValid) {
            alert("Please fill all delivery address fields");
            return;
        }

        if (!/^[0-9]{10}$/.test(deliveryAddress.mobileNumber)) {
            alert("Please enter a valid 10-digit mobile number");
            return;
        }

        if (!/^[0-9]{6}$/.test(deliveryAddress.pincode)) {
            alert("Please enter a valid 6-digit PIN code");
            return;
        }

        try {
            setLoading(true);
            console.log("CART ITEMS:", JSON.stringify(cartItem, null, 2));
            const orderItems = cartItem.map((item) => {
                if (item.type === "custom") {
                    return {
                        type: "custom",
                        base: item.base,
                        sauce: item.sauce,
                        cheese: item.cheese,
                        vegetables: item.vegetables,
                        quantity: item.quantity
                    };
                }

                return {
                    type: "regular",
                    pizzaId: item._id || item.id,
                    quantity: item.quantity
                };
            });

            const response = await api.post("/orders", {
                items: orderItems,
                deliveryAddress,
                paymentMethod
            });

            console.log(response.data);

            alert("Order placed successfully!");

            clearCart();
            navigate("/");

        } catch (error) {
            console.log(error);

            alert(
                error.response?.data?.message ||
                "Something went wrong while placing order"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="checkout-page">

            <h1>Complete Your Order</h1>

            <div className="checkout-container">

                {/* Delivery Address */}
                <div className="address-section">

                    <h2>Delivery Address</h2>

                    <p className="section-subtitle">
                        Enter your details for a smooth delivery.
                    </p>

                    <div className="form-group">
                        <label>Full Name</label>
                        <input
                            type="text"
                            name="fullName"
                            placeholder="Enter your full name"
                            value={deliveryAddress.fullName}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Mobile Number</label>
                        <input
                            type="text"
                            name="mobileNumber"
                            placeholder="Enter 10-digit mobile number"
                            value={deliveryAddress.mobileNumber}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Flat / Apartment Number</label>
                        <input
                            type="text"
                            name="flatNo"
                            placeholder="Flat or apartment number"
                            value={deliveryAddress.flatNo}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>House Address</label>
                        <input
                            type="text"
                            name="houseAddress"
                            placeholder="Enter house address"
                            value={deliveryAddress.houseAddress}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>Street / Area</label>
                        <input
                            type="text"
                            name="street"
                            placeholder="Enter street or area"
                            value={deliveryAddress.street}
                            onChange={handleChange}
                        />
                    </div>

                    <div className="form-group">
                        <label>PIN Code</label>
                        <input
                            type="text"
                            name="pincode"
                            placeholder="Enter 6-digit PIN code"
                            value={deliveryAddress.pincode}
                            onChange={handleChange}
                        />
                    </div>

                </div>

                {/* Order Summary */}
                <div className="summary-section">

                    <h2>Order Summary</h2>

                    <p className="section-subtitle">
                        Review your delicious choices.
                    </p>

                    {cartItem.map((item) => (

                        <div className="summary-item" key={item.id}>

                            <div className="summary-details">
                                <h4>
                                    {item.name || "Custom Pizza"}
                                </h4>

                                <p>
                                    Quantity: {item.quantity}
                                </p>
                            </div>

                            <p className="summary-price">
                                ₹{item.price * item.quantity}
                            </p>

                        </div>

                    ))}

                    <div className="price-breakdown">

                        <div>
                            <span>Subtotal</span>
                            <span>₹{totalPrice}</span>
                        </div>

                        <div>
                            <span>Delivery Fee</span>
                            <span className="free-delivery">
                                FREE
                            </span>
                        </div>

                    </div>

                    <div className="summary-total">
                        <h3>Total Amount</h3>
                        <h3>₹{totalPrice}</h3>
                    </div>

                </div>

                {/* Payment Method */}
                <div className="payment-section">

                    <h2>Payment Method</h2>

                    <p className="section-subtitle">
                        Choose how you want to pay.
                    </p>

                    <label className="payment-option">

                        <input
                            type="radio"
                            name="paymentMethod"
                            value="COD"
                            checked={paymentMethod === "COD"}
                            onChange={(e) =>
                                setPaymentMethod(e.target.value)
                            }
                        />

                        <span>Cash on Delivery (COD)</span>

                    </label>

                    <button
                        className="place-order-btn"
                        onClick={handlePlaceOrder}
                        disabled={loading}
                    >
                        {loading ? "Placing Order..." : "Place Order →"}
                    </button>

                </div>

            </div>

        </div>
    );
}

export default Checkout;
