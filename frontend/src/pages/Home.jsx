
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import {
    FaFacebookF,
    FaInstagram,
    FaTwitter
} from "react-icons/fa";
import "./Home.css";

function Home() {

    const navigate = useNavigate();

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    });

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        localStorage.removeItem("user");

        setUser(null);
        navigate("/");
    };

    return (
        <div className="home-page">

            {/* Navbar */}
            <nav className="navbar">

                <h2 className="logo">
                    Pizza<span>Hub.</span>
                </h2>

                <div className="nav-links">
                    <a href="#home">Home</a>
                    <Link to="/menu">Menu</Link>
                     {user && <Link to="/my-orders">My Orders</Link>}
                    <a href="#about">About</a>
                    <a href="#contact">Contact</a>
                </div>

                <div className="nav-buttons">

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
                        <>
                            <Link to="/login" className="signin-btn">
                                Sign In
                            </Link>

                            <Link to="/register" className="signup-btn">
                                Sign Up
                            </Link>
                        </>
                    )}

                </div>

            </nav>
            <section className="hero" id="home">

                <div className="hero-content">

                    <p className="tagline">
                        FRESH • HOT • DELICIOUS
                    </p>

                    <h1>
                        Your Favorite
                        <span> Pizza,</span>
                        <br />
                        Delivered Fresh.
                    </h1>

                    <p className="description">
                        Enjoy delicious pizzas made with fresh
                        ingredients and delivered straight to
                        your doorstep.
                    </p>

                    <div className="hero-buttons">

                        {user ? (
                            <Link to="/menu" className="signup-btn">
                                Order Now
                            </Link>
                        ) : (
                            <>
                                <Link to="/register" className="signup-btn">
                                    Get Started
                                </Link>

                                <Link to="/login" className="signin-btn">
                                    Sign In
                                </Link>
                            </>
                        )}

                    </div>

                </div>

                <div className="hero-image">

                    <img
                        src="https://images.unsplash.com/photo-1513104890138-7c749659a591"
                        alt="Delicious Pizza"
                    />

                </div>

            </section>

            {/* Menu Section */}
            <section className="menu-section" id="menu">

                <div className="section-heading">

                    <p>OUR MENU</p>

                    <h2>Explore Our Pizzas</h2>

                    <span>
                        Freshly prepared, delicious pizzas for everyone.
                    </span>

                </div>

                <div className="pizza-cards">

                    <div className="pizza-card">

                        <img
                            src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002"
                            alt="Margherita Pizza"
                        />

                        <h3>Margherita Pizza</h3>

                        <p>
                            Fresh mozzarella, tomato sauce and basil.
                        </p>

                        <h4>₹199</h4>

                    </div>

                    <div className="pizza-card">

                        <img
                            src="https://images.unsplash.com/photo-1628840042765-356cda07504e"
                            alt="Pepperoni Pizza"
                        />

                        <h3>Pepperoni Pizza</h3>

                        <p>
                            Loaded with cheese and delicious pepperoni.
                        </p>

                        <h4>₹299</h4>

                    </div>

                    <div className="pizza-card">

                        <img
                            src="https://images.unsplash.com/photo-1513104890138-7c749659a591"
                            alt="Veggie Pizza"
                        />

                        <h3>Veggie Pizza</h3>

                        <p>
                            Fresh vegetables with creamy mozzarella.
                        </p>

                        <h4>₹249</h4>

                    </div>

                </div>

            </section>

            {/* About Section */}
            <section className="about-section" id="about">

                <div className="about-image">

                    <img
                        src="https://images.unsplash.com/photo-1579751626657-72bc17010498"
                        alt="Fresh Pizza"
                    />

                </div>

                <div className="about-content">

                    <p>ABOUT PIZZAHUB</p>

                    <h2>Why Choose PizzaHub?</h2>

                    <span>
                        We believe great pizza starts with fresh ingredients,
                        delicious recipes and a passion for quality.
                        Every pizza is prepared with love and delivered fresh
                        to your doorstep.
                    </span>

                    <ul>
                        <li>✓ Fresh Ingredients</li>
                        <li>✓ Quality Cheese</li>
                        <li>✓ Made With Love</li>
                        <li>✓ Fast Delivery</li>
                    </ul>

                </div>

            </section>

            {/* Contact + Footer Section */}
            <footer className="main-footer" id="contact">

                {/* Contact Area */}
                <div className="footer-contact">

                    <p>LET'S CONNECT</p>

                    <h2>
                        Good Food. Great Moments.
                        <span> Let's Talk.</span>
                    </h2>

                    <p>
                        Have questions or need help with your order?
                        We'd love to hear from you.
                    </p>

                    <a href="mailto:rohansingh822004@gmail.com">
                        Get In Touch →
                    </a>

                </div>

                {/* Footer Content */}
                <div className="footer-content">

                    <div className="footer-brand">

                        <h2 className="logo">
                            Pizza<span>Hub.</span>
                        </h2>

                        <p>
                            Freshly baked happiness, delivered
                            straight to your doorstep.
                        </p>

                    </div>

                    <div className="footer-column">

                        <h3>Explore</h3>

                        <a href="#home">Home</a>
                        <a href="#menu">Our Menu</a>
                        <a href="#about">About Us</a>

                    </div>

                    <div className="footer-column">

                        <h3>Support</h3>

                        <a href="#contact">Contact Us</a>

                        <a href="mailto:rohansingh822004@gmail.com">
                            Email Support
                        </a>

                    </div>

                    <div className="footer-column">

                        <h3>Follow Us</h3>

                        <p>Stay connected with PizzaHub.</p>

                        <div className="social-icons">

                            <a
                                href="https://facebook.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Facebook"
                            >
                                <FaFacebookF />
                            </a>

                            <a
                                href="https://instagram.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Instagram"
                            >
                                <FaInstagram />
                            </a>

                            <a
                                href="https://twitter.com"
                                target="_blank"
                                rel="noreferrer"
                                aria-label="Twitter"
                            >
                                <FaTwitter />
                            </a>

                        </div>

                    </div>

                </div>

                <div className="footer-bottom">

                    <p>
                        © 2026 PizzaHub. All Rights Reserved.
                    </p>

                </div>

            </footer>

        </div>
    );
}

export default Home;
