
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api.js";
import "./AdminLogin.css";

function AdminLogin() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setError("");
            setLoading(true);

            const response = await api.post(
                "/auth/login",
                formData
            );

            const { accessToken, user } = response.data.data;

            localStorage.removeItem("accessToken");
            localStorage.removeItem("user");
            if (user.role !== "admin") {
                setError("Access denied! Admin only.");
                return;
            }

            localStorage.setItem("accessToken", accessToken);
            localStorage.setItem("user", JSON.stringify(user));

            navigate("/admin/dashboard");

        } catch (error) {
            setError(
                error.response?.data?.message || "Login failed"
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-page">

            <div className="admin-login-card">

                <h1>Admin Login</h1>
                <p>Sign in to manage Pizza Delivery</p>

                <form onSubmit={handleSubmit}>

                    <input
                        type="email"
                        name="email"
                        placeholder="Admin Email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                    />

                    <input
                        type="password"
                        name="password"
                        placeholder="Password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Logging in..." : "Login"}
                    </button>

                </form>

                {error && <p className="admin-error">{error}</p>}

            </div>

        </div>
    );
}

export default AdminLogin;
