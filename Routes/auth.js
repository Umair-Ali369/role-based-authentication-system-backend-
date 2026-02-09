const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const users = require("../users");

const router = express.Router();

// REGISTER
router.post("/register", async (req, res) => {
  const { name, email, password, role, adminCode } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  const existingUser = users.find(u => u.email === email);
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }

  // Admin verification
  if (role === "admin") {
    if (!adminCode || adminCode !== process.env.ADMIN_SECRET) {
      return res.status(403).json({ message: "Invalid admin secret code" });
    }
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const newUser = {
    id: users.length + 1,
    name,
    email,
    password: hashedPassword,
    role: role || "user"
  };

  users.push(newUser);

  res.status(201).json({
    message: "User registered successfully",
    role: newUser.role
  });
});


// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const user = users.find((u) => u.email === email);
  if (!user) return res.status(400).json( { message: "Invalid Credential" } );

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(403).json({ message: "Invalid Credential" } );

  const token = jwt.sign(
  {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);

  res.json({
     token,
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  },
  })
});

module.exports = router;
