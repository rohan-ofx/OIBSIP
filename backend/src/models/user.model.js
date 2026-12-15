import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        mobileNumber:{
            type: String,
            required: true,
            unique: true,
            trim: true
        },
        password: {
            type: String,
            required: true
        },
        role: {
            type: String,
            enum: ["user", "admin"],
            default: "user"
        },
        isEmailVerified: {
            type: Boolean,
            default: false
        },

        emailVerificationOTP: {
            type: String,
            default: null
        },

        emailVerificationOTPExpires: {
            type : Date,
            default: null
        },

        isMobileVerified: {
            type: Boolean,
            default: false
        },

        mobileVerificationOTP: {
            type : String,
            default: null
        },
        mobileVerificationOTPExpires: {
            type: Date,
            default: null
        },

        passwordResetToken: {
        type: String,
        default: null
        },

        loginOTP: {
            type: String,
            default: null
        },
        loginOTPExpires: {
            type: Date,
            default: null
        },
        refreshToken:{
            type:String,
            default:null
        },

        passwordResetTokenExpires: {
            type: Date,
            default: null
        }
    },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);

export default User;