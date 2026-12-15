import { useState } from "react";
import api from "../../services/api.js";

function ForgotPassword(){

const [formData , setFormData] = useState({
    email:""
});

const [message , setMessage] = useState("");
const [error , setError] = useState("");

const handleChange = (e) =>{
    const {name , value} = e.target;

    setFormData({
        ...formData,
    [name]:value,

    });
}
const handleSubmit = async(e) =>{
    e.preventDefault();

    try{
        setMessage("");
        setError("");

        const response = await api.post(
            "/auth/forgot-password",
            formData
        )
        setMessage(response.data.message);
    }catch(error){
         setError(error.response?.data?.message ||
                "Something went wrong");
    }
};

return(
    <div>
        <h1>Verification</h1>

        <form onSubmit={handleSubmit}>
            <input
             type="email"
             name="email"
             placeholder="Enter your registered email"
             value={formData.email}
             onChange={handleChange}
             required />

             <button type="submit">
                Submit
             </button>
        </form>

        {message && <p>{message}</p>}
        {error && <p>{error}</p>}
    </div>
)

}

export default ForgotPassword;