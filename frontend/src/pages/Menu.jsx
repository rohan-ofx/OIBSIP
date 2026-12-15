
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Menu.css";

function Menu() {
    const navigate = useNavigate();

    const [pizzas, setPizzas] = useState([]);
    const [category, setCategory] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    });

    useEffect(() => {
        const fetchPizzas = async () => {
            try {
                setError("");

                const response = await api.get("/pizzas");

                setPizzas(response.data.data);
            } catch (error) {
                setError(
                    error.response?.data?.message ||
                    "Failed to load pizzas"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchPizzas();
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");

        setUser(null);
        navigate("/");
    };

    const filteredPizzas = category === "All"
        ? pizzas
        : pizzas.filter((pizza) => pizza.category === category);

    if (loading) {
        return <div className="menu-page">Loading pizzas...</div>;
    }

    if (error) {
        return <div className="menu-page">{error}</div>;
    }

    return (
        <div className="menu-page">
            <nav className="menu-navbar">

                <Link to="/" className="menu-logo">
                    Pizza<span>Hub.</span>
                </Link>

                <div className="menu-nav-links">
                    <Link to="/">Home</Link>
                    <Link to="/menu">Menu</Link>
                    <Link to="/cart">Cart</Link>
                    <Link to="/custom-pizza">Custom Pizza</Link>

                    {user ? (
                        <>
                            <span className="welcome-user">
                                Hello, {user.name}
                            </span>

                            <button
                                className="logout-btn"
                                onClick={handleLogout}
                            >
                                Logout
                            </button>
                        </>
                    ) : (
                        <Link to="/login">Sign In</Link>
                    )}
                </div>

            </nav>
            <section className="menu-header">
                <p>FRESH & DELICIOUS</p>

                <h1>Explore Our Menu</h1>

                <span>
                    Discover your favourite pizza, freshly baked just for you.
                </span>
            </section>

            {/* Category Filters */}
            <section className="menu-container">

                <div className="menu-filters">
                    {["All", "Veg", "Non-Veg"].map((item) => (
                        <button
                            key={item}
                            className={category === item ? "active" : ""}
                            onClick={() => setCategory(item)}
                        >
                            {item}
                        </button>
                    ))}
                </div>

                {/* Pizza Cards */}
                <div className="menu-pizza-grid">

                    {filteredPizzas.length > 0 ? (
                        filteredPizzas.map((pizza) => (
                            <div
                                className="menu-pizza-card"
                                key={pizza._id}
                            >
                                <Link
                                    to={`/pizza/${pizza._id}`}
                                    className="pizza-details-link"
                                >
                                    <img
                                        src={pizza.image}
                                        alt={pizza.name}
                                    />

                                    <div className="menu-pizza-info">

                                        <span className="pizza-category">
                                            {pizza.category}
                                        </span>

                                        <h3>{pizza.name}</h3>

                                        <p>{pizza.description}</p>

                                        <div className="pizza-card-bottom">
                                            <h4>₹{pizza.price}</h4>

                                            <span>View Details →</span>
                                        </div>

                                    </div>
                                </Link>
                            </div>
                        ))
                    ) : (
                        <p className="no-pizzas">
                            No pizzas available in this category.
                        </p>
                    )}

                </div>

            </section>
            <footer className="menu-footer">
                <h2>Pizza<span>Hub.</span></h2>

                <p>
                    Freshly baked happiness, delivered to your doorstep.
                </p>

                <p>© 2026 PizzaHub. All Rights Reserved.</p>
            </footer>

        </div>
    );
}

export default Menu;
