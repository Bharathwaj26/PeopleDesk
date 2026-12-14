import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { z } from "zod";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import loginHero from "../assets/login-hero.jpg";
import "./LoginPage.css";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const parsed = loginSchema.safeParse({ email: email.trim(), password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Invalid credentials.");
      return;
    }

    setIsLoading(true);
    try {
      await login(parsed.data.email, parsed.data.password);
      addToast("Signed in successfully", "success");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Invalid email or password."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="bg-glow bg-glow--blue" aria-hidden="true" />
      <div className="bg-glow bg-glow--lime" aria-hidden="true" />

      <header className="login-navbar">
        <div className="nav-actions">
          <span className="nav-tab nav-tab--active">PeopleDesk HRMS</span>
        </div>
      </header>

      <main className="login-main">
        <section className="hero-visual">
          <img
            src={loginHero}
            alt="Employee working on laptop"
            className="hero-image"
          />
        </section>

        <section className="glass-card" aria-label="Sign in form">
          <div className="glass-header">
            <h1>Hello!</h1>
            <h2>Welcome Back</h2>
          </div>

          {error && (
            <div className="login-error" role="alert">
              {error}
            </div>
          )}

          <form className="glass-form" onSubmit={handleSubmit} noValidate>
            <div className="input-group">
              <input
                id="email"
                type="email"
                className="glass-input"
                placeholder="Enter Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            <div className="input-group">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                className="glass-input glass-input--password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button
                type="button"
                className="eye-toggle"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>

            <div className="forgot-row">
              <Link to="/forgot-password" className="forgot-link">
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              className="signin-btn"
              disabled={isLoading}
            >
              {isLoading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
