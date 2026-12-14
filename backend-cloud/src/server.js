const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcrypt");
const path = require("path");
require("dotenv").config();

const pool = require("./config/db");
const authRoutes = require("./routes/auth");
const dashboardRoutes = require("./routes/dashboard");
const employeeRoutes = require("./routes/employees");
const hrmsRoutes = require("./routes/hrms");

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (err) {
    res.status(500).json({ status: "error", database: err.message });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/employees", employeeRoutes);
app.use("/api", hrmsRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Internal server error" });
});

async function bootstrapAdmin() {
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL;
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD;
  if (!email || !password) return;

  try {
    const [[existing]] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);
    if (existing) return;

    const [[adminRole]] = await pool.query("SELECT id FROM roles WHERE name = 'ADMIN'");
    if (!adminRole) return;

    const hash = await bcrypt.hash(password, 10);
    await pool.query(
      "INSERT INTO users (email, password_hash, role_id, is_active) VALUES (?, ?, ?, TRUE)",
      [email, hash, adminRole.id]
    );
    console.log(`Bootstrapped ADMIN user: ${email}`);
  } catch (err) {
    console.warn("Admin bootstrap skipped:", err.message);
  }
}

const PORT = Number(process.env.PORT || 5000);
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`PeopleDesk backend running on http://localhost:${PORT}`);
    bootstrapAdmin();
  });
}

module.exports = app;
