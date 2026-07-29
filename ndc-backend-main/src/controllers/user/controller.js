const bcrypt = require("bcrypt");
const User = require("../../models/user/model");
const { asyncHandler } = require("../../middleware/errorHandler");

// Strip the password before returning a user to the client
const sanitize = (u) => {
  const obj = u.toObject ? u.toObject() : u;
  delete obj.password;
  return obj;
};

// GET /api/users - list all users
const getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.status(200).json({ success: true, count: users.length, data: users });
});

// GET /api/users/:id - get single user
const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select("-password");
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }
  res.status(200).json({ success: true, data: user });
});

// POST /api/users - create a new user
const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, department, permissions, dob, address, profileImage } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: "name, email, and password are required" });
  }

  if (role && !["admin", "coo", "dean", "principal", "hod", "faculty"].includes(role)) {
    return res.status(400).json({ success: false, message: `Invalid role: ${role}` });
  }

  const existing = await User.findOne({ email });
  if (existing) {
    return res.status(400).json({ success: false, message: "Email is already registered" });
  }

  const salt = await bcrypt.genSalt(10);
  const hashedPassword = await bcrypt.hash(password, salt);

  const newUser = new User({
    name,
    email,
    password: hashedPassword,
    role: role || "faculty",
    department: department || "",
    permissions: Array.isArray(permissions) ? permissions : [],
    dob: dob || "",
    address: address || "",
    profileImage: profileImage || "",
  });

  await newUser.save();
  res.status(201).json({ success: true, message: "User created successfully", data: sanitize(newUser) });
});

// PUT /api/users/:id - update a user
const updateUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, department, permissions, dob, address, profileImage } = req.body;

  if (role && !["admin", "coo", "dean", "principal", "hod", "faculty"].includes(role)) {
    return res.status(400).json({ success: false, message: `Invalid role: ${role}` });
  }

  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  // Guard: don't let the last admin be demoted out of the admin role
  if (user.role === "admin" && role && role !== "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      return res.status(400).json({ success: false, message: "Cannot demote the last admin" });
    }
  }

  if (email && email !== user.email) {
    const dup = await User.findOne({ email, _id: { $ne: user._id } });
    if (dup) {
      return res.status(400).json({ success: false, message: "Email is already registered" });
    }
    user.email = email;
  }

  if (name !== undefined) user.name = name;
  if (role !== undefined) user.role = role;
  if (department !== undefined) user.department = department;
  if (Array.isArray(permissions)) user.permissions = permissions;
  if (dob !== undefined) user.dob = dob;
  if (address !== undefined) user.address = address;
  if (profileImage !== undefined) user.profileImage = profileImage;

  if (password) {
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);
  }
  
  await user.save();
  res.status(200).json({ success: true, message: "User updated successfully", data: sanitize(user) });
});

// DELETE /api/users/:id - delete a user
const deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ success: false, message: "User not found" });
  }

  if (req.user && String(req.user.id) === String(user._id)) {
    return res.status(400).json({ success: false, message: "You cannot delete your own account" });
  }

  if (user.role === "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      return res.status(400).json({ success: false, message: "Cannot delete the last admin" });
    }
  }

  await User.deleteOne({ _id: user._id });
  res.status(200).json({ success: true, message: "User deleted successfully" });
});

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser };
