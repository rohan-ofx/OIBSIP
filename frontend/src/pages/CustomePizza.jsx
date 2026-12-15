import { CartContext } from "../context/CartContext";
import { useContext , useState } from "react";
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";
import "./CustomePizza.css"

function CustomPizza() {

    const bases = [
        { name: "Thin Crust", price: 80 },
        { name: "Thick Crust", price: 100 },
        { name: "Cheese Burst", price: 140 },
        { name: "Wheat Crust", price: 120 },
        { name: "Classic Crust", price: 90 }
    ];

    const sauces = [
        { name: "Tomato Sauce", price: 20 },
        { name: "BBQ Sauce", price: 30 },
        { name: "Pesto Sauce", price: 40 },
        { name: "White Sauce", price: 35 },
        { name: "Peri Peri Sauce", price: 30 }
    ];

    const cheeses = [
        { name: "Mozzarella", price: 50 },
        { name: "Cheddar", price: 60 },
        { name: "Parmesan", price: 70 }
    ];

    const vegetables = [
        { name: "Onion", price: 15 },
        { name: "Capsicum", price: 20 },
        { name: "Tomato", price: 15 },
        { name: "Mushroom", price: 30 },
        { name: "Olives", price: 25 },
        { name: "Corn", price: 20 }
    ];

    const navigate = useNavigate();
    const [base, setBase] = useState(bases[0]);
    const [sauce, setSauce] = useState(sauces[0]);
    const [cheese, setCheese] = useState(cheeses[0]);
    const [selectedVegetables, setSelectedVegetables] = useState([]);
    const {addToCart} = useContext(CartContext);

    const toggleVegetable = (vegetable) => {

        const exists = selectedVegetables.find(
            (item) => item.name === vegetable.name
        );

        if (exists) {
            setSelectedVegetables(
                selectedVegetables.filter(
                    (item) => item.name !== vegetable.name
                )
            );
        } else {
            setSelectedVegetables([...selectedVegetables, vegetable]);
        }
    };

    const totalPrice =
        base.price +
        sauce.price +
        cheese.price +
        selectedVegetables.reduce(
            (total, vegetable) => total + vegetable.price, 0
        );

    const handleAdd = () =>{
        const customPizza = {
            id: Date.now(),
            name:"Custom Pizza",
            base:base.name,
            sauce:sauce.name,
            cheese: cheese.name,
            vegetables:selectedVegetables.map((item) => item.name),
            price:totalPrice
        };

        addToCart(customPizza);
        navigate("/cart");
    }    

    return (
        <div className="custom-pizza-page">

            {/* Navbar */}
            <nav className="custom-navbar">
                <Link to="/" className="custom-logo">
                    Pizza<span>Hub.</span>
                </Link>

                <div>
                    <Link to="/">Home</Link>
                    <Link to="/menu">Menu</Link>
                    <Link to="/cart">Cart</Link>
                </div>
            </nav>

            {/* Page Header */}
            <section className="custom-header">
                <p>MAKE IT YOUR WAY</p>
                <h1>Build Your Own Pizza</h1>
                <span>
                    Choose your favourite ingredients and create your perfect pizza.
                </span>
            </section>

            <section className="custom-container">

                {/* Base Selection */}
                <div className="custom-section">
                    <h2>1. Choose Your Base</h2>

                    <div className="custom-options">
                        {bases.map((item) => (
                            <button
                                key={item.name}
                                className={base.name === item.name ? "selected" : ""}
                                onClick={() => setBase(item)}
                            >
                                <span>{item.name}</span>
                                <strong>₹{item.price}</strong>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Sauce Selection */}
                <div className="custom-section">
                    <h2>2. Choose Your Sauce</h2>

                    <div className="custom-options">
                        {sauces.map((item) => (
                            <button
                                key={item.name}
                                className={sauce.name === item.name ? "selected" : ""}
                                onClick={() => setSauce(item)}
                            >
                                <span>{item.name}</span>
                                <strong>₹{item.price}</strong>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Cheese Selection */}
                <div className="custom-section">
                    <h2>3. Choose Your Cheese</h2>

                    <div className="custom-options">
                        {cheeses.map((item) => (
                            <button
                                key={item.name}
                                className={cheese.name === item.name ? "selected" : ""}
                                onClick={() => setCheese(item)}
                            >
                                <span>{item.name}</span>
                                <strong>₹{item.price}</strong>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Vegetable Selection */}
                <div className="custom-section">
                    <h2>4. Choose Your Vegetables</h2>
                    <p className="custom-hint">You can select multiple vegetables.</p>

                    <div className="custom-options">
                        {vegetables.map((item) => (
                            <button
                                key={item.name}
                                className={
                                    selectedVegetables.some(
                                        (vegetable) => vegetable.name === item.name
                                    ) ? "selected" : ""
                                }
                                onClick={() => toggleVegetable(item)}
                            >
                                <span>{item.name}</span>
                                <strong>₹{item.price}</strong>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Price Summary */}
                <div className="custom-summary">
                    <h2>Your Pizza Summary</h2>

                    <p>Base: {base.name}</p>
                    <p>Sauce: {sauce.name}</p>
                    <p>Cheese: {cheese.name}</p>
                    <p>
                        Vegetables: {
                            selectedVegetables.length > 0
                                ? selectedVegetables.map((item) => item.name).join(", ")
                                : "None"
                        }
                    </p>

                    <h3>Total Price: ₹{totalPrice}</h3>


                    <button
                        className="custom-add-btn"
                        onClick={handleAdd}
                    >
                        Add Custom Pizza to Cart
                    </button>
                </div>

            </section>

            {/* Footer */}
            <footer className="custom-footer">
                <h2>Pizza<span>Hub.</span></h2>
                <p>Freshly baked happiness, delivered to your doorstep.</p>
                <p>© 2026 PizzaHub. All Rights Reserved.</p>
            </footer>

        </div>
    );
}

export default CustomPizza;
