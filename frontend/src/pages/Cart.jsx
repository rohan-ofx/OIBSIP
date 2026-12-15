
import { useContext } from "react";
import { Link } from "react-router-dom";
import { CartContext } from "../context/CartContext.jsx";
import "./Cart.css";

function Cart() {

    const {
        cartItem,
        removeFromCart,
        updateQuantity,
        totalPrice
    } = useContext(CartContext);

    const totalItems = cartItem.reduce(
        (total, item) => total + item.quantity,
        0
    );

    return (
        <div className="cart-page">

            {/* Navbar */}
            <nav className="cart-navbar">

                <Link to="/" className="cart-logo">
                    Pizza<span>Hub.</span>
                </Link>

                <div>
                    <Link to="/">Home</Link>
                    <Link to="/menu">Menu</Link>
                    <Link to="/cart">Cart</Link>
                </div>

            </nav>

            {/* Cart Header */}
            <section className="cart-header">
                <h1>My Cart</h1>
                <p>Review your delicious pizza selection.</p>
            </section>

            {/* Cart Container */}
            <section className="cart-container">

                {cartItem.length === 0 ? (

                    <div className="empty-cart">

                        <h2>Your Cart is Empty!</h2>

                        <p>
                            Add some delicious pizzas to get started.
                        </p>

                        <Link to="/menu">
                            Explore Menu
                        </Link>

                    </div>

                ) : (

                    <>

                        {/* Cart Items */}
                        <div className="cart-items">

                            {cartItem.map((item) => (

                                <div
                                    className="cart-item"
                                    key={item.id}
                                >

                                    <img
                                        src={item.image}
                                        alt={item.name}
                                    />

                                    <div className="cart-item-info">

                                        <h3>{item.name}</h3>

                                        <p>₹{item.price}</p>

                                        <div className="quantity-control">

                                            <button
                                                onClick={() =>
                                                    updateQuantity(
                                                        item.id,
                                                        item.quantity - 1
                                                    )
                                                }
                                                disabled={item.quantity <= 1}
                                            >
                                                -
                                            </button>

                                            <span>{item.quantity}</span>

                                            <button
                                                onClick={() =>
                                                    updateQuantity(
                                                        item.id,
                                                        item.quantity + 1
                                                    )
                                                }
                                            >
                                                +
                                            </button>

                                        </div>

                                    </div>

                                    <div className="cart-item-right">

                                        <h3>
                                            ₹{item.price * item.quantity}
                                        </h3>

                                        <button
                                            className="remove-btn"
                                            onClick={() =>
                                                removeFromCart(item.id)
                                            }
                                        >
                                            Remove
                                        </button>

                                    </div>

                                </div>

                            ))}

                        </div>

                        {/* Cart Summary */}
                        <div className="cart-summary">

                            <h2>Order Summary</h2>

                            <div>
                                <span>Total Items</span>
                                <span>{totalItems}</span>
                            </div>

                            <div>
                                <span>Subtotal</span>
                                <span>₹{totalPrice}</span>
                            </div>

                            <div className="cart-total">
                                <span>Total Amount</span>
                                <span>₹{totalPrice}</span>
                            </div>

                            <Link
                                to="/checkout"
                                className="checkout-btn"
                            >
                                Proceed to Checkout
                            </Link>

                        </div>

                    </>

                )}

            </section>

        </div>
    );
}

export default Cart;
