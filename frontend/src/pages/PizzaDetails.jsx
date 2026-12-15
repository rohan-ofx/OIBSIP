
import { useState, useEffect, useContext } from "react";
import { CartContext } from "../context/CartContext.jsx";
import { Link, useParams, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./PizzaDetails.css";

function PizzaDetails() {
    const { id } = useParams();
    const navigate = useNavigate();

    const { addToCart } = useContext(CartContext);

    const [pizza, setPizza] = useState(null);
    const [quantity, setQuantity] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const fetchPizza = async () => {
            try {
                const response = await api.get(`/pizzas/${id}`);

                setPizza(response.data.data);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load pizza details"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPizza();
    }, [id]);

    if (loading) {
        return (
            <div className="pizza-details-page">
                <h2>Loading pizza details...</h2>
            </div>
        );
    }

    if (error || !pizza) {
        return (
            <div className="pizza-not-found">
                <h2>Pizza Not Found!</h2>
                <Link to="/menu">Back to Menu</Link>
            </div>
        );
    }

    const handleAddToCart = () => {
        addToCart({
            ...pizza,
            id: pizza._id,
        }, quantity);

        navigate("/cart");
    };

    return (
        <div className="pizza-details-page">
            <nav className="details-navbar">

                <Link to="/" className="details-logo">
                    Pizza<span>Hub.</span>
                </Link>

                <div>
                    <Link to="/">Home</Link>
                    <Link to="/menu">Menu</Link>
                    <Link to="/cart">Cart</Link>
                </div>

            </nav>
            <section className="pizza-details-container">

                <div className="details-image">
                    <img src={pizza.image} alt={pizza.name} />
                </div>

                <div className="details-content">

                    <span className="details-category">
                        {pizza.category}
                    </span>

                    <h1>{pizza.name}</h1>

                    <p>{pizza.description}</p>

                    <h2>₹{pizza.price}</h2>

                    {/* Quantity Selector */}
                    <div className="quantity-selector">

                        <span>Quantity:</span>

                        <button
                            onClick={() =>
                                setQuantity((prev) => Math.max(1, prev - 1))
                            }
                        >
                            -
                        </button>

                        <strong>{quantity}</strong>

                        <button
                            onClick={() =>
                                setQuantity((prev) => prev + 1)
                            }
                        >
                            +
                        </button>

                    </div>

                    <h3 className="details-total">
                        Total: ₹{pizza.price * quantity}
                    </h3>

                    <button
                        className="details-cart-btn"
                        onClick={handleAddToCart}
                    >
                        Add to Cart
                    </button>

                    <Link to="/menu" className="back-menu">
                        ← Back to Menu
                    </Link>

                </div>

            </section>

        </div>
    );
}

export default PizzaDetails;
