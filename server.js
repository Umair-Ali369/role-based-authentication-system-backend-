const express = require("express");
const cors = require("cors");
const authMiddleware = require("./Middleware/authMiddleware");
const roleMiddleware = require("./Middleware/roleMiddleware");
const authRoute = require("./Routes/auth");
const dotenv = require('dotenv')

dotenv.config()

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// AUTH ROUTES
app.use("/api/auth", authRoute);

// USER DASHBOARD
app.get("/api/user-dashboard", authMiddleware, (req, res) => {
  res.json({
    Message: `Welcome User`,
    user : req.user
  });
});

// ADMIN DASHBOARD
app.get(
  "/api/admin-dashboard",
  authMiddleware,
  roleMiddleware("admin"),
  (req, res) => {
    res.json({
      Message: `Welcome Admin`,
      user : req.user
    });
  },
);

// SERVER
app.listen(PORT, () => {
  console.log(`The Server is running on http://localhost:${PORT}`);
});
