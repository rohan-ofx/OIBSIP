import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../services/api.js";
import "./Register.css"

function Register(){
    const navigate = useNavigate();
    const [formData , setformData] = useState({
        name: "",
        email: "",
        mobileNumber:"",
        password:""
    });

    const [message,setMessage] = useState("");
    const [error, setError]= useState("");

    const handleChange = (e) => {
        const {name , value} = e.target;

        setformData({
            ...formData,
            [name]:value
        });
    };

    const handleSubmit = async(e) => {
        e.preventDefault();

        try{
            setError("");
            setMessage("");

            const response = await api.post("/auth/register", formData);

            navigate("/verify-email",{
                state: {email:formData.email}
            });
        } catch(error){
            setError(
            error.response?.data?.message ||
            "Registration failed"
            );
        }
    }


return (
    <div className="register-page">

        <div className="register-container">
        <h1>Create Account</h1>

        <form onSubmit={handleSubmit}>
            <input 
             type="text"
             name="name"
             placeholder="Enter your name"
             value={formData.name}
             onChange={handleChange}
             required 
             />

             <input 
             type="text"
             name="email"
             placeholder="Enter your email"
             value={formData.email}
             onChange={handleChange}
             required
             />

             <input 
             type="tel"
             name="mobileNumber"
             placeholder="Enter mobile number"
             value={formData.mobileNumber}
             onChange={handleChange}
             required
             />

             <input
             type="password"
             name="password"
             placeholder="Enter password"
             value={formData.password}
             onChange={handleChange}
             required
             />

            <button type="submit">
                Register</button> 
        </form>

        {message && <p>{message}</p>}

        {error &&  <p>{error}</p>}

        </div>

    </div>
);
}

export default Register;