import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import api from "../../services/api";

function VerifyEmail(){

 const location = useLocation();
 const navigate = useNavigate();

const [formData , setFormData] = useState({
    email: location.state?.email || "",
    otp: ""
});

const [message , setMessage] = useState("");
const [error,setError] = useState("");
const [resendMessage, setResendMessage] = useState("");
const [resendError, setResendError] = useState("");
const [resending, setResending] = useState(false);

const handleChange = (e) => {
    const {name,value} = e.target;

    setFormData({
        ...formData,
        [name]: value
    });
}

const handleSubmit = async(e) =>{
    e.preventDefault();

    try{
        setError("");
        setMessage("");

        const response = await api.post(
            "/auth/verify-email",
            formData
        );

        setMessage(response.data.message);
        navigate("/login", {
    state: {
        message: response.data.message
    }
});
    } catch(error){
        setError(
            error.response?.data?.message ||
            "Email verification failed"
        );
    }
};


const handleResendOTP = async () => {
    try {
        setResendError("");
        setResendMessage("");
        setResending(true);

        const response = await api.post(
            "/auth/resend-email-otp",
            {
                email: formData.email
            }
        );

        setResendMessage(response.data.message);

    } catch (error) {
        setResendError(
            error.response?.data?.message ||
            "Failed to resend OTP"
        );
    } finally {
        setResending(false);
    }
};


    return(
        <div>
            <h1>verify Your Email</h1>

            <form onSubmit={handleSubmit}>

                <input type="text"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required

                />
                 <input 
                 type="text"
                 inputMode="numeric"
                 maxLength={6}
                 name="otp"
                 placeholder="Enter your OTP"
                 value={formData.otp}
                 onChange={handleChange}
                 required
                 />


                 <button type="submit">
                    Submit
                 </button>



<button
    type="button"
    onClick={handleResendOTP}
    disabled={resending || !formData.email}
>
    {resending ? "Sending..." : "Resend OTP"}
</button>

{resendMessage && <p>{resendMessage}</p>}

{resendError && <p>{resendError}</p>}


            </form>

            {message && <p>{message}</p>}
            {error && <p>{error}</p>}
        </div>
    )

}

export default VerifyEmail;