
import { useEffect, useState } from "react";
import api from "../../services/api.js";
import "./AdminPizzas.css";

function AdminPizzas() {
    const [pizzas, setPizzas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [editingId, setEditingId] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        category:"Veg",
        description: "",
        price: "",
        image: ""
    });

    // Fetch pizzas
    const fetchPizzas = async () => {
        try {
            const response = await api.get("/pizzas");
            setPizzas(response.data.data);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to fetch pizzas"
            );
        } finally {
            setLoading(false);
        }
    };

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((previousData) => ({
            ...previousData,
            [name]: value
        }));
    };

    // Add or update pizza
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);
            setError("");
            setSuccess("");

            const pizzaData = {
                ...formData,
                price: Number(formData.price)
            };

            let response;

            if (editingId) {
                response = await api.patch(
                    `/pizzas/${editingId}`,
                    pizzaData
                );

                setPizzas((previousPizzas) =>
                    previousPizzas.map((pizza) =>
                        pizza._id === editingId
                            ? response.data.data
                            : pizza
                    )
                );

                setSuccess("Pizza updated successfully!");
            } else {
                response = await api.post(
                    "/pizzas/createpizza",
                    pizzaData
                );

                setPizzas((previousPizzas) => [
                    ...previousPizzas,
                    response.data.data
                ]);

                setSuccess("Pizza added successfully!");
            }

            setFormData({
                name: "",
                category:"Veg",
                description: "",
                price: "",
                image: ""
            });

            setEditingId(null);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Something went wrong"
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Select pizza for editing
    const handleEdit = (pizza) => {
        setEditingId(pizza._id);

        setFormData({
            name: pizza.name,
            description: pizza.description,
            price: pizza.price,
            image: pizza.image,
            category: pizza.category || "Veg"
        });

        setError("");
        setSuccess("");
    };

    // Cancel editing
    const handleCancelEdit = () => {
        setEditingId(null);

        setFormData({
            name: "",
            description: "",
            price: "",
            image: "",
            category:"Veg"
        });
    };

    // Delete pizza
    const handleDelete = async (pizzaId) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this pizza?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await api.delete(`/pizzas/${pizzaId}`);

            setPizzas((previousPizzas) =>
                previousPizzas.filter(
                    (pizza) => pizza._id !== pizzaId
                )
            );

            if (editingId === pizzaId) {
                handleCancelEdit();
            }

            setSuccess("Pizza deleted successfully!");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Failed to delete pizza"
            );
        }
    };

    useEffect(() => {
        fetchPizzas();
    }, []);

    if (loading) {
        return (
            <div className="admin-pizzas">
                <h2>Loading pizzas...</h2>
            </div>
        );
    }

    return (
        <div className="admin-pizzas">

            <div className="pizza-header">
                <h1>Manage Pizzas</h1>
                <p>Add and manage your pizza menu.</p>
            </div>

            {error && (
                <div className="pizza-message error-message">
                    {error}
                </div>
            )}

            {success && (
                <div className="pizza-message success-message">
                    {success}
                </div>
            )}

            {/* Add / Edit Pizza Form */}
            <section className="add-pizza-section">

                <h2>
                    {editingId ? "Edit Pizza" : "Add New Pizza"}
                </h2>

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
                        <label>Pizza Name</label>
                        <input
                            type="text"
                            name="name"
                            value={formData.name}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Description</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Price (₹)</label>
                        <input
                            type="number"
                            name="price"
                            value={formData.price}
                            onChange={handleChange}
                            min="1"
                            step="0.01"
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Image URL</label>
                        <input
                            type="url"
                            name="image"
                            value={formData.image}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
    <label>Pizza Category</label>

    <select
        name="category"
        value={formData.category}
        onChange={handleChange}
        required
    >
        <option value="Veg">Veg</option>
        <option value="Non-Veg">Non-Veg</option>
    </select>
</div>

                    <button
                        type="submit"
                        className="add-pizza-btn"
                        disabled={submitting}
                    >
                        {submitting
                            ? "Saving..."
                            : editingId
                                ? "Update Pizza"
                                : "Add Pizza"}
                    </button>

                    {editingId && (
                        <button
                            type="button"
                            className="cancel-edit-btn"
                            onClick={handleCancelEdit}
                        >
                            Cancel Edit
                        </button>
                    )}

                </form>

            </section>

            {/* Pizza List */}
            <section className="pizza-list-section">

                <div className="pizza-list-header">
                    <h2>All Available Pizzas</h2>
                    <span>{pizzas.length} Pizzas</span>
                </div>

                {pizzas.length === 0 ? (
                    <p className="empty-pizzas">
                        No pizzas available.
                    </p>
                ) : (

                    <div className="pizza-grid">

                        {pizzas.map((pizza) => (

                            <div className="pizza-card" key={pizza._id}>

                                <img
                                    src={pizza.image}
                                    alt={pizza.name}
                                    className="pizza-card-image"
                                />

                                <div className="pizza-card-content">

                                    <h3>{pizza.name}</h3>

                                    <p className="pizza-category">
                                        {pizza.category}
                                    </p>

                                    <p>{pizza.description}</p>

                                    <h4>₹{pizza.price}</h4>

                                    <div className="pizza-actions">

                                        <button
                                            className="edit-pizza-btn"
                                            onClick={() => handleEdit(pizza)}
                                        >
                                            Edit
                                        </button>

                                        <button
                                            className="delete-pizza-btn"
                                            onClick={() =>
                                                handleDelete(pizza._id)
                                            }
                                        >
                                            Delete
                                        </button>

                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                )}

            </section>

        </div>
    );
}

export default AdminPizzas;
