import { useState } from "react";
import api from "../../services/api.js";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css"

function Login() {

    const navigate = useNavigate();

    const [formData, setFormData] = useState({
        email: "",
        password: ""
    });

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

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
            setMessage("");

            const response = await api.post(
                "/auth/login",
                formData
            );

            const { accessToken, user } = response.data.data;

            localStorage.setItem("accessToken", accessToken);
            localStorage.setItem("user", JSON.stringify(user));

            setMessage(response.data.message);

            navigate("/");

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "Login failed"
            );
        }
    };

    return (
        <div className="login-page">
              <div className="login-container">

            
            <h1>Welcome Back</h1>

            

            <form onSubmit={handleSubmit}>

                <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                />

                <input
                    type="password"
                    name="password"
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                />

                <button type="submit">
                    Sign In
                </button>

            </form>

            <p>
                Don't have an account?
                <Link to="/register">Sign Up</Link>
            </p>

            <Link to="/forgot-password">
                Forgot Password?
            </Link>

            {message && <p>{message}</p>}
            {error && <p>{error}</p>}

            </div>

        </div>
    );
}

export default Login;
