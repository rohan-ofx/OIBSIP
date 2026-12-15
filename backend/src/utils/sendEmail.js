import nodemailer from "nodemailer";

const sendEmail = async(Option) => {
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth:{
           user: process.env.EMAIL_USER,
           pass: process.env.EMAIL_PASS 
        }
    });

    const mailOption = {
        from: process.env.EMAIL_USER,
        to: Option.email,
        subject: Option.subject,
        text: Option.message
    };
    
   const info =  await transporter.sendMail(mailOption);
   console.log("Email accepted:",info.accepted);
   console.log("email rejected:", info.rejected);
};

export default sendEmail;