import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

// Secret key (you can also use process.env.JWT_SECRET from .env)
const JWT_SECRET = process.env.JWT_SECRET || "your_secret_key_here";

/**
 * 📝 REGISTER USER
 */
router.post("/register", async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ msg: "Email already registered" });

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create new user
    const newUser = new User({
      fullName,
      email,
      password: hashedPassword,
    });
    await newUser.save();

    res.status(201).json({ msg: "Registration successful ✅" });
  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({ msg: "Server error ❌" });
  }
});

/**
 * 🔑 LOGIN USER
 */
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ msg: "User not found ❌" });

    // Compare passwords
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(400).json({ msg: "Invalid credentials ❌" });

    // Create JWT token
    const token = jwt.sign(
      { id: user._id, fullName: user.fullName },
      JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.status(200).json({
      msg: "Login successful ✅",
      token,
      user: { id: user._id, fullName: user.fullName, email: user.email },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({ msg: "Server error ❌" });
  }
});

/**
 * 👤 GET LOGGED-IN USER
 */
router.get("/me", async (req, res) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];
    if (!token) return res.status(401).json({ msg: "No token ❌" });

    // Verify token
    const decoded = jwt.verify(token, JWT_SECRET);

    // Get user without password
    const user = await User.findById(decoded.id).select("-password");
    if (!user) return res.status(404).json({ msg: "User not found ❌" });

    res.json(user);
  } catch (error) {
    console.error("Get User Error:", error);
    res.status(401).json({ msg: "Invalid token ❌" });
  }
});

/**
 * 🧠 TEST ROUTE
 */
router.get("/test", (req, res) => {
  res.send("API working fine ✅");
});

export default router;
