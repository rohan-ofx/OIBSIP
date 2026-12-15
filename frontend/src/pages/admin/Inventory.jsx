
import { useEffect, useState } from "react";
import api from "../../services/api.js";
import "./Inventory.css";

function AdminInventory() {
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const initialForm = {
        name: "",
        category: "base",
        quantity: "",
        lowStockThreshold: "20",
        price: ""
    };

    const [formData, setFormData] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);

    // Fetch all inventory
    const fetchInventory = async () => {
        try {
            setError("");

            const response = await api.get("/inventory");

            setInventory(response.data.data);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch inventory"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Reset form
    const resetForm = () => {
        setFormData(initialForm);
        setEditingId(null);
    };

    // Add or update inventory
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError("");
            setMessage("");

            const payload = {
                name: formData.name.trim(),
                category: formData.category,
                quantity: Number(formData.quantity),
                lowStockThreshold: Number(formData.lowStockThreshold),
                price: Number(formData.price)
            };

            if (
                !payload.name ||
                formData.quantity === "" ||
                formData.lowStockThreshold === "" ||
                formData.price === ""
            ) {
                setError("Please fill all fields");
                return;
            }

            if (
                !Number.isInteger(payload.quantity) ||
                payload.quantity < 0 ||
                !Number.isInteger(payload.lowStockThreshold) ||
                payload.lowStockThreshold < 0 ||
                !Number.isFinite(payload.price) ||
                payload.price < 0
            ) {
                setError("Please enter valid values");
                return;
            }

            if (editingId) {
                await api.patch(
                    `/inventory/${editingId}`,
                    payload
                );

                setMessage("Inventory updated successfully");
            } else {
                await api.post("/inventory", payload);

                setMessage("Inventory added successfully");
            }

            resetForm();
            await fetchInventory();

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Something went wrong"
            );
        }
    };

    // Edit inventory
    const handleEdit = (item) => {
        setEditingId(item._id);

        setFormData({
            name: item.name,
            category: item.category,
            quantity: String(item.quantity),
            lowStockThreshold: String(item.lowStockThreshold),
            price: String(item.price)
        });

        setMessage("");
        setError("");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    };

    if (loading) {
        return (
            <div className="admin-inventory">
                <h2>Loading inventory...</h2>
            </div>
        );
    }

    return (
        <div className="admin-inventory">

            <h1>Inventory Management</h1>

            {/* Add / Edit Form */}
            <div className="inventory-form-container">

                <h2>
                    {editingId ? "Edit Inventory" : "Add New Inventory"}
                </h2>

                {error && (
                    <p className="inventory-error">{error}</p>
                )}

                {message && (
                    <p className="inventory-message">{message}</p>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="inventory-form-grid">

                        <div className="inventory-field">
                            <label>Item Name</label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                placeholder="Enter item name"
                                required
                            />
                        </div>

                        <div className="inventory-field">
                            <label>Category</label>
                            <select
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                            >
                                <option value="base">Base</option>
                                <option value="sauce">Sauce</option>
                                <option value="cheese">Cheese</option>
                                <option value="vegetable">Vegetable</option>
                            </select>
                        </div>

                        <div className="inventory-field">
                            <label>Quantity</label>
                            <input
                                type="number"
                                name="quantity"
                                min="0"
                                step="1"
                                value={formData.quantity}
                                onChange={handleChange}
                                placeholder="Enter quantity"
                                required
                            />
                        </div>

                        <div className="inventory-field">
                            <label>Low Stock Threshold</label>
                            <input
                                type="number"
                                name="lowStockThreshold"
                                min="0"
                                step="1"
                                value={formData.lowStockThreshold}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="inventory-field">
                            <label>Price (₹)</label>
                            <input
                                type="number"
                                name="price"
                                min="0"
                                step="0.01"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="Enter price"
                                required
                            />
                        </div>

                    </div>

                    <div className="inventory-form-actions">

                        <button type="submit">
                            {editingId ? "Update Inventory" : "Add Inventory"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                className="inventory-cancel-btn"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}

                    </div>

                </form>
            </div>

            {/* Inventory List */}
            <div className="inventory-list-container">

                <h2>All Inventory Items</h2>

                {inventory.length === 0 ? (
                    <p>No inventory items found.</p>
                ) : (
                    <div className="inventory-table-wrapper">

                        <table className="inventory-table">

                            <thead>
                                <tr>
                                    <th>Name</th>
                                    <th>Category</th>
                                    <th>Quantity</th>
                                    <th>Threshold</th>
                                    <th>Price</th>
                                    <th>Status</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>

                                {inventory.map((item) => {

                                    const isLowStock =
                                        item.quantity <= item.lowStockThreshold;

                                    return (
                                        <tr key={item._id}>

                                            <td>{item.name}</td>

                                            <td>{item.category}</td>

                                            <td>{item.quantity}</td>

                                            <td>{item.lowStockThreshold}</td>

                                            <td>₹{item.price}</td>

                                            <td>
                                                <span
                                                    className={
                                                        isLowStock
                                                            ? "stock-low"
                                                            : "stock-available"
                                                    }
                                                >
                                                    {isLowStock
                                                        ? "Low Stock"
                                                        : "Available"}
                                                </span>
                                            </td>

                                            <td>
                                                <button
                                                    className="inventory-edit-btn"
                                                    onClick={() => handleEdit(item)}
                                                >
                                                    Edit
                                                </button>
                                            </td>

                                        </tr>
                                    );
                                })}

                            </tbody>

                        </table>

                    </div>
                )}

            </div>

        </div>
    );
}

export default AdminInventory;
