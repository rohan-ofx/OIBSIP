import dotenv from "dotenv"

dotenv.config();

import sendEmail from "./utils/sendEmail.js";

const testEmail = async() => {
    try {
        await sendEmail({
            email:"amansinghrock222@gmail.com",
            subject: "Pizza Delivery Email Test",
            message: "welcome you have done it."
        });
        console.log("Email send successfully")
    } catch (error) {
        console.log("Email sending failed:" , error.message);
    }
};

testEmail();