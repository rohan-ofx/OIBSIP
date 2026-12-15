import { useState } from "react";
import { useParams } from "react-router-dom";
import api from "../../services/api.js";

function ResetPassword(){

    const { token } = useParams();

    const [formData, setFormData] = useState({
        password: "",
        confirmPassword: ""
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

    const handleSubmit = async(e) =>{
        e.preventDefault();

    try {
        setMessage("");
        setError("");

        if(formData.password !== formData.confirmPassword){
            setError("Password do not match")
            return;
        }
        const response = await api.patch(
            `/auth/reset-password/${token}`,
            {
                password : formData.password
            }
        );

        setMessage(response.data.message);
    } catch (error) {
        setError(
            error.response?.data?.message||
            "password reset failed"
        );
    }
}

    return (
        <div>
            <h1>Reset Password</h1>

            <form onSubmit={handleSubmit}>
                <input 
                type="password"
                name="password"
                placeholder="Enter your Password"
                value={formData.password}
                onChange={handleChange}
                required
                />

                <input 
                 type="password"
                 name="confirmPassword"
                 placeholder="Re-Enter your Password"
                 value={formData.confirmPassword}
                 onChange={handleChange}
                 required
                 />

                 <button type="submit">
                    Submit
                 </button>
            </form>
             {message && <p>{message}</p>}
            {error && <p>{error}</p>}
        </div>
    );
}

export default ResetPassword;