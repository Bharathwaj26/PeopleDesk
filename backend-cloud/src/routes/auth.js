const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { z } = require("zod");
const pool = require("../config/db");
const { authenticate, loginLimiter } = require("../middleware/auth");
const { logAudit } = require("../utils/audit");

const router = express.Router();
const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || "dev_access_secret";
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || "dev_refresh_secret";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

function signAccessToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role_name },
    ACCESS_SECRET,
    { expiresIn: "15m" }
  );
}

function signRefreshToken(user) {
  return jwt.sign({ id: user.id }, REFRESH_SECRET, { expiresIn: "7d" });
}

router.post("/login", loginLimiter, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ message: "Invalid email or password format" });
  }

  const { email, password } = parsed.data;
  const [rows] = await pool.query(
    `SELECT u.id, u.email, u.password_hash, u.is_active, r.name AS role_name
     FROM users u
     JOIN roles r ON u.role_id = r.id
     WHERE u.email = ?`,
    [email]
  );

  const user = rows[0];
  if (!user || !user.is_active) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const refreshHash = crypto.createHash("sha256").update(refreshToken).digest("hex");

  await pool.query("UPDATE users SET refresh_token_hash = ? WHERE id = ?", [
    refreshHash,
    user.id,
  ]);

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  await logAudit(user.id, "User logged in", "auth", user.id);

  return res.json({
    accessToken,
    user: { id: user.id, email: user.email, role: user.role_name },
  });
});

router.post("/refresh", async (req, res) => {
  const token = req.cookies?.refreshToken;
  if (!token) {
    return res.status(401).json({ message: "No refresh token" });
  }
  try {
    const payload = jwt.verify(token, REFRESH_SECRET);
    const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
    const [rows] = await pool.query(
      `SELECT u.id, u.email, u.is_active, u.refresh_token_hash, r.name AS role_name
       FROM users u
       JOIN roles r ON u.role_id = r.id
       WHERE u.id = ?`,
      [payload.id]
    );
    const user = rows[0];
    if (!user || !user.is_active || user.refresh_token_hash !== tokenHash) {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    const newAccessToken = signAccessToken(user);
    const newRefreshToken = signRefreshToken(user);
    const newHash = crypto.createHash("sha256").update(newRefreshToken).digest("hex");
    await pool.query("UPDATE users SET refresh_token_hash = ? WHERE id = ?", [
      newHash,
      user.id,
    ]);

    res.cookie("refreshToken", newRefreshToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.json({
      accessToken: newAccessToken,
      user: { id: user.id, email: user.email, role: user.role_name },
    });
  } catch {
    return res.status(401).json({ message: "Refresh token expired" });
  }
});

router.post("/logout", authenticate, async (req, res) => {
  await pool.query("UPDATE users SET refresh_token_hash = NULL WHERE id = ?", [
    req.user.id,
  ]);
  res.clearCookie("refreshToken");
  await logAudit(req.user.id, "User logged out", "auth", req.user.id);
  return res.json({ message: "Logged out" });
});

router.post("/forgot-password", async (req, res) => {
  const email = String(req.body?.email || "").trim();
  if (!email) return res.status(400).json({ message: "Email is required" });

  const token = crypto.randomBytes(24).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  await pool.query(
    "UPDATE users SET reset_token_hash = ?, reset_token_expires = DATE_ADD(NOW(), INTERVAL 1 HOUR) WHERE email = ?",
    [tokenHash, email]
  );

  return res.json({
    message: "If the account exists, a password reset token has been generated.",
  });
});

router.post("/reset-password", async (req, res) => {
  const { token, newPassword } = req.body || {};
  if (!token || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ message: "Valid token and password (min 8 chars) required" });
  }
  const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
  const [rows] = await pool.query(
    "SELECT id FROM users WHERE reset_token_hash = ? AND reset_token_expires > NOW()",
    [tokenHash]
  );
  if (!rows[0]) {
    return res.status(400).json({ message: "Invalid or expired reset token" });
  }
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await pool.query(
    "UPDATE users SET password_hash = ?, reset_token_hash = NULL, reset_token_expires = NULL WHERE id = ?",
    [passwordHash, rows[0].id]
  );
  return res.json({ message: "Password reset successfully" });
});

router.post("/change-password", authenticate, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword || String(newPassword).length < 8) {
    return res.status(400).json({ message: "New password must be at least 8 characters" });
  }
  const [rows] = await pool.query("SELECT password_hash FROM users WHERE id = ?", [
    req.user.id,
  ]);
  const valid = rows[0] && (await bcrypt.compare(currentPassword, rows[0].password_hash));
  if (!valid) {
    return res.status(400).json({ message: "Current password is incorrect" });
  }
  const passwordHash = await bcrypt.hash(newPassword, 10);
  await pool.query("UPDATE users SET password_hash = ? WHERE id = ?", [
    passwordHash,
    req.user.id,
  ]);
  await logAudit(req.user.id, "Changed password", "auth", req.user.id);
  return res.json({ message: "Password updated" });
});

module.exports = router;
