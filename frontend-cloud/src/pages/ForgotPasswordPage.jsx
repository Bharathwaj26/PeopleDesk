import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client";
import "./LoginPage.css";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setLoading(true);
    try {
      const res = await api.post("/auth/forgot-password", { email: email.trim() });
      setMessage(res.data?.message || "If the account exists, a reset link has been generated.");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to process request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page" style={{ justifyContent: "center", alignItems: "center" }}>
      <div className="glass-card">
        <div className="glass-header">
          <h1>Forgot Password</h1>
        </div>
        {error && <div className="login-error">{error}</div>}
        {message && (
          <div style={{ color: "#4ade80", fontSize: "0.85rem", marginBottom: "0.9rem", textAlign: "center" }}>
            {message}
          </div>
        )}
        <form className="glass-form" onSubmit={handleSubmit}>
          <input
            type="email"
            className="glass-input"
            placeholder="Enter your work email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <button type="submit" className="signin-btn" disabled={loading}>
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>
        <p className="signup-prompt">
          <Link to="/login">Back to Sign In</Link>
        </p>
      </div>
    </div>
  );
}
