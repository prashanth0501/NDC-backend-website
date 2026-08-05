const bcrypt = require("bcrypt");
const axios = require("axios");
const User = require("../../models/user/model");
const { signToken } = require("../../middleware/auth");
const { asyncHandler } = require("../../middleware/errorHandler");

const login = asyncHandler(async (req, res) => {
  const { email, password, otp } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ success: false, message: "Invalid email or password" });

  // Require OTP validation flag
  if (!otp) return res.status(400).json({ success: false, message: "OTP is required for login" });
  if (user.loginOtp !== otp) {
    return res.status(401).json({ success: false, message: "Invalid OTP provided" });
  }
  
  // Clear OTP on successful login
  user.loginOtp = null;
  user.loginOtpExpiry = null;
  user.loginOtpAttempts = 0;
  await user.save();

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(401).json({ success: false, message: "Invalid email or password" });

  const token = signToken(user);
  res.json({
    success: true,
    data: {
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        dob: user.dob,
        address: user.address,
        profileImage: user.profileImage,
        department: user.department,
        permissions: user.permissions,
        createdAt: user.createdAt,
      },
    },
  });
});

const me = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(401).json({ success: false, message: "User session invalid" });
  res.json({
    success: true,
    data: {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      dob: user.dob,
      address: user.address,
      profileImage: user.profileImage,
      department: user.department,
      permissions: user.permissions,
      createdAt: user.createdAt,
    },
  });
});

const updateProfile = asyncHandler(async (req, res) => {
  const { name, dob, address, profileImage } = req.body;
  
  const updatedUser = await User.findByIdAndUpdate(
    req.user.id,
    { name, dob, address, profileImage },
    { new: true, runValidators: true }
  );

  if (!updatedUser) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  res.json({
    success: true,
    data: {
      id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      role: updatedUser.role,
      dob: updatedUser.dob,
      address: updatedUser.address,
      profileImage: updatedUser.profileImage,
      department: updatedUser.department,
      permissions: updatedUser.permissions,
      createdAt: updatedUser.createdAt,
    },
  });
});

const resetPassword = asyncHandler(async (req, res) => {
  const { email, otp, password } = req.body;

  if (!email || !otp || !password) {
    return res.status(400).json({ success: false, message: "Email, OTP, and password are required" });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  if (!user.loginOtp || user.loginOtp !== otp) {
    return res.status(401).json({ success: false, message: "Invalid or expired OTP" });
  }

  if (password.length < 8) {
    return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  user.password = hashedPassword;
  user.loginOtp = null;
  user.loginOtpExpiry = null;
  user.loginOtpAttempts = 0;
  await user.save();

  console.log(`[AUTH] Password reset successfully for user: ${email}`);

  res.json({ success: true, message: "Password updated successfully" });
});

const updatePassword = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email and new password are required" });
  }

  const user = await User.findOne({ email });
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  if (password.length < 8) {
    return res.status(400).json({ success: false, message: "Password must be at least 8 characters" });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  user.password = hashedPassword;
  await user.save();

  res.json({ success: true, message: "Password updated successfully" });
});

const requestOtp = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ success: false, message: "Email is required" });

  const user = await User.findOne({ email });
  if (!user) {
    // Return success anyway to prevent email enumeration
    return res.json({ success: true, message: "If your email is registered, you will receive an OTP." });
  }

  // Generate 6 digit OTP (or use default 000000 for specific emails)
  const isDefaultAccount = ["admin@ndc.edu", "jayanth.m@ncetmail.com", "admin@nagarjunadegreecollege.co.in"].includes(user.email);
  const otp = isDefaultAccount ? "000000" : Math.floor(100000 + Math.random() * 900000).toString();
  
  user.loginOtp = otp;
  user.loginOtpExpiry = Date.now() + 10 * 60 * 1000; // 10 minutes
  user.loginOtpAttempts = 0;
  await user.save();

  if (!isDefaultAccount) {
    try {
      console.log(`[EMAIL SERVICE] Attempting to send OTP email to ${user.email}...`);
      await axios.post("https://api.emailjs.com/api/v1.0/email/send", {
        service_id: process.env.EMAILJS_SERVICE_ID,
        template_id: process.env.EMAILJS_TEMPLATE_ID,
        user_id: process.env.EMAILJS_PUBLIC_KEY,
        accessToken: process.env.EMAILJS_PRIVATE_KEY,
        template_params: {
          email: user.email,
          to_name: user.name || "Admin",
          otp: otp
        }
      });
      console.log(`[EMAIL SERVICE] Successfully sent OTP email to ${user.email}`);
    } catch (err) {
      console.error("[EMAIL SERVICE] Error sending email:", err.response?.data || err.message);
      return res.status(500).json({ success: false, message: "Failed to send OTP email" });
    }
  }

  res.json({ success: true, message: "OTP sent to your email." });
});

const verifyOtp = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) return res.status(400).json({ success: false, message: "Email and OTP are required" });

  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  if (user.loginOtpAttempts >= 3) {
    return res.status(429).json({ success: false, message: "Too many failed attempts. Please request a new OTP." });
  }

  if (!user.loginOtp || !user.loginOtpExpiry || Date.now() > user.loginOtpExpiry) {
    return res.status(400).json({ success: false, message: "OTP is expired or invalid. Please request a new one." });
  }

  if (user.loginOtp !== otp) {
    user.loginOtpAttempts += 1;
    await user.save();
    return res.status(400).json({ success: false, message: "Invalid OTP" });
  }

  res.json({ success: true, message: "OTP verified successfully." });
});

module.exports = { login, me, updateProfile, resetPassword, updatePassword, requestOtp, verifyOtp };
