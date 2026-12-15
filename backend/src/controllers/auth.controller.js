import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import jwt from "jsonwebtoken";

import asyncHandler from "../utils/asyncHandler.js";
import ApiError from "../utils/ApiError.js";
import ApiResponse from "../utils/ApiResponse.js";
import sendEmail from "../utils/sendEmail.js";
import generateTokens from "../utils/generateToken.js";
import PendingRegistration from "../models/pendingRegistration.model.js";

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  path: "/api/v1/auth",
};

const registerUser = asyncHandler(async (req, res) => {
  const { name, email, mobileNumber, password } = req.body;

  if (!name || !email || !mobileNumber || !password) {
    throw new ApiError(400, "All fields are required");
  }

  const normalizedEmail = email.toLowerCase().trim();
  const normalizedMobile = mobileNumber.trim();

  // Check already registered user
  const existingUser = await User.findOne({
    $or: [{ email: normalizedEmail }, { mobileNumber: normalizedMobile }],
  });

  if (existingUser) {
    throw new ApiError(409, "Email or mobile number already registered");
  }

  // Delete expired pending registrations
  await PendingRegistration.deleteMany({
    emailVerificationOTPExpires: { $lte: new Date() },
  });

  // Check existing pending registration
  const existingPending = await PendingRegistration.findOne({
    $or: [{ email: normalizedEmail }, { mobileNumber: normalizedMobile }],
  });

  if (existingPending) {
    // Same email and mobile: allow a fresh OTP
    if (
      existingPending.email !== normalizedEmail ||
      existingPending.mobileNumber !== normalizedMobile
    ) {
      throw new ApiError(
        409,
        "Email or mobile number already has a pending registration",
      );
    }
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const emailOTP = crypto.randomInt(100000, 1000000).toString();

  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

  const registrationData = {
    name,
    email: normalizedEmail,
    mobileNumber: normalizedMobile,
    password: hashedPassword,
    emailVerificationOTP: emailOTP,
    emailVerificationOTPExpires: otpExpiry,
  };

  let pendingRegistration;

  if (existingPending) {
    Object.assign(existingPending, registrationData);
    pendingRegistration = await existingPending.save();
  } else {
    pendingRegistration = await PendingRegistration.create(registrationData);
  }

  await sendEmail({
    email: pendingRegistration.email,
    subject: "Pizza Delivery - Email Verification",
    message: `Hello ${pendingRegistration.name},

Your email verification OTP is: ${emailOTP}

This OTP is valid for 5 minutes.

Please do not share this OTP with anyone.`,
  });

  return res
    .status(201)
    .json(
      new ApiResponse(
        201,
        { registrationId: pendingRegistration._id },
        "Registration successful. Please verify your email.",
      ),
    );
});

const verifyEmailOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    throw new ApiError(400, "Email and OTP are required");
  }
  const normalizedEmail = email.toLowerCase().trim();
  const pendingRegistration = await PendingRegistration.findOne({
    email: normalizedEmail,
  });

  if (!pendingRegistration) {
    throw new ApiError(
      404,
      "Registration not found or OTP expired. Please register again.",
    );
  }

  if (
    pendingRegistration.emailVerificationOTP !== otp ||
    pendingRegistration.emailVerificationOTPExpires < new Date()
  ) {
    throw new ApiError(400, "Invalid or expired OTP");
  }
  await User.create({
    name: pendingRegistration.name,
    email: pendingRegistration.email,
    mobileNumber: pendingRegistration.mobileNumber,
    password: pendingRegistration.password,
    isEmailVerified: true,
  });

  await PendingRegistration.deleteOne({
    _id: pendingRegistration._id,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Email verified successfully"));
});

const resendEmailOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const normalizedEmail = email.toLowerCase().trim();

  const pendingRegistration = await PendingRegistration.findOne({
    email: normalizedEmail,
  });

  if (!pendingRegistration) {
    throw new ApiError(404, "Registration not found. Please register again.");
  }

  const emailOTP = crypto.randomInt(100000, 1000000).toString();

  const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

  pendingRegistration.emailVerificationOTP = emailOTP;
  pendingRegistration.emailVerificationOTPExpires = otpExpiry;

  await pendingRegistration.save();

  await sendEmail({
    email: pendingRegistration.email,
    subject: "Pizza Delivery - New Verification OTP",
    message: `Hello ${pendingRegistration.name},

Your new Email Verification OTP is ${emailOTP}.

This OTP is valid for 5 minutes.

Please do not share this OTP with anyone.`,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "New Verification OTP sent successfully"));
});

const loginUser = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    throw new ApiError(400, "Email and password are required");
  }
  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  });
  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }
  if (!user.isEmailVerified) {
    throw new ApiError(403, "Please verify your email first");
  }
  const isPasswordVaild = await bcrypt.compare(password, user.password);
  if (!isPasswordVaild) {
    throw new ApiError(401, "Invalid email or password");
  }

  const { accessToken, refreshToken } = generateTokens(user);

  user.refreshToken = hashToken(refreshToken);

  await user.save();

  res.cookie("refreshToken", refreshToken, {
    ...refreshCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res.status(200).json(
    new ApiResponse(
      200,
      {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
        accessToken,
      },
      "Login successful",
    ),
  );
});
const refreshAccessToken = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }

  const decodeToken = jwt.verify(
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET,
  );

  const user = await User.findById(decodeToken.id);

  if (!user || !user.refreshToken) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const hashedToken = hashToken(incomingRefreshToken);

  if (user.refreshToken !== hashedToken) {
    throw new ApiError(401, "Invalid refresh token");
  }

  const { accessToken, refreshToken: newRefreshToken } = generateTokens(user);

  const newHashedToken = hashToken(newRefreshToken);

  const updatedUser = await User.findOneAndUpdate(
    {
      _id: user._id,
      refreshToken: hashedToken,
    },
    {
      $set: {
        refreshToken: newHashedToken,
      },
    },
    {
      new: true,
    },
  );

  if (!updatedUser) {
    throw new ApiError(401, "Refresh token already used or invalid");
  }
  res.cookie("refreshToken", newRefreshToken, {
    ...refreshCookieOptions,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  return res
    .status(200)
    .json(
      new ApiResponse(
        200,
        { accessToken },
        "Access token refreshed successfully",
      ),
    );
});

const logoutUser = asyncHandler(async (req, res) => {
  const incomingRefreshToken = req.cookies?.refreshToken;

  if (!incomingRefreshToken) {
    throw new ApiError(401, "Refresh token is required");
  }
  const decodeToken = jwt.verify(
    incomingRefreshToken,
    process.env.REFRESH_TOKEN_SECRET,
  );
  const user = await User.findById(decodeToken.id);
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const hashedToken = hashToken(incomingRefreshToken);

  if (user.refreshToken !== hashedToken) {
    throw new ApiError(401, "Invalid refresh token");
  }
  user.refreshToken = null;
  await user.save();

  res.clearCookie("refreshToken", refreshCookieOptions);

  return res.status(200).json(new ApiResponse(200, {}, "Logout successful"));
});

const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;

  if (!email) {
    throw new ApiError(400, "Email is required");
  }

  const user = await User.findOne({
    email: email.toLowerCase().trim(),
  });
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  const resetToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = hashToken(resetToken);

  user.passwordResetTokenExpires = new Date(Date.now() + 15 * 60 * 1000);
  await user.save();
  const resetURL = `http://localhost:5173/reset-password/${resetToken}`;

  await sendEmail({
    email: user.email,
    subject: "Pizza Delivery - Password Reset",
    message: `Hello ${user.name},

You requested a password reset.

Click this link to reset your password:
${resetURL}

This link is valid for 15 minutes.

If you did not request this, please ignore this email.`,
  });

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset link sent successfully"));
});

const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  if (!token || !password) {
    throw new ApiError(400, "Token and new password are required");
  }
  const hashedToken = hashToken(token);
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetTokenExpires: { $gt: new Date() },
  });
  if (!user) {
    throw new ApiError(400, "Invalid or expired password reset token");
  }

  // Hash new password
  const hashedPassword = await bcrypt.hash(password, 10);

  user.password = hashedPassword;

  user.passwordResetToken = null;
  user.passwordResetTokenExpires = null;
  user.refreshToken = null;

  await user.save();

  return res
    .status(200)
    .json(new ApiResponse(200, {}, "Password reset successfully"));
});


const getAllUsers = asyncHandler(async (req, res) => {

    const users = await User.find()
        .select("-password -refreshToken -emailVerificationOTP -mobileVerificationOTP -passwordResetToken");

    return res.status(200).json(
        new ApiResponse(
            200,
            users,
            "All users fetched successfully"
        )
    );
});


export {
  registerUser,
  verifyEmailOTP,
  resendEmailOTP,
  loginUser,
  refreshAccessToken,
  logoutUser,
  forgotPassword,
  resetPassword,
  getAllUsers
};