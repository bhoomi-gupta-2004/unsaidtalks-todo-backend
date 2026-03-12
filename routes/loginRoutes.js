const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const AuthUser = require("../models/User");
const router = express.Router();

router.post("/login", async (req, res) => {
  try {
   
    const { email, password, rememberMe } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await AuthUser.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    
    const tokenExpiry = rememberMe ? 7 * 24 * 60 * 60 : 60 * 60;

  
    const token = jwt.sign(
      { userId: user._id }, //payload
      process.env.JWT_SECRET, //secretkey
      { expiresIn: tokenExpiry } //options -- optional
    );

  res.status(200).json({
  message: "Login successful",
  token,
  expiresIn: tokenExpiry,
  userId: user._id,
  name: user.name
});

  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
