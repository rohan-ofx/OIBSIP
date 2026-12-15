
import { createContext, useState } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {

    const [cartItem, setCartItem] = useState([]);

    // Add pizza to cart
    const addToCart = (pizza, quantity = 1) => {

        const pizzaId = pizza._id || pizza.id || pizza.pizzaId;

        const newItem = {
            ...pizza,
            id: pizzaId,
            quantity
        };

        setCartItem((prevItems) => {

            const existingPizza = prevItems.find(
                (item) => item.id === pizzaId
            );

            if (existingPizza) {
                return prevItems.map((item) =>
                    item.id === pizzaId
                        ? {
                            ...item,
                            quantity: item.quantity + quantity
                        }
                        : item
                );
            }

            return [...prevItems, newItem];
        });
    };

    // Remove pizza from cart
    const removeFromCart = (id) => {
        setCartItem((prevItems) =>
            prevItems.filter((item) => item.id !== id)
        );
    };

    // Update pizza quantity
    const updateQuantity = (id, newQuantity) => {

        if (newQuantity < 1) return;

        setCartItem((prevItems) =>
            prevItems.map((item) =>
                item.id === id
                    ? { ...item, quantity: newQuantity }
                    : item
            )
        );
    };

    // Clear entire cart
    const clearCart = () => {
        setCartItem([]);
    };

    // Calculate total price
    const totalPrice = cartItem.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    return (
        <CartContext.Provider
            value={{
                cartItem,
                addToCart,
                removeFromCart,
                updateQuantity,
                clearCart,
                totalPrice
            }}
        >
            {children}
        </CartContext.Provider>
    );
}
