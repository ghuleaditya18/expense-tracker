import { useState } from "react";
import { CheckCircle2, Lock, Mail, User, Wallet } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  extractApiError,
  validateEmail,
  validateName,
  validatePassword,
} from "../utils/validators";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const nextErrors = {};
    const nameErr = validateName(name);
    const emailErr = validateEmail(email);
    const passwordErr = validatePassword(password);
    if (nameErr) nextErrors.name = nameErr;
    if (emailErr) nextErrors.email = emailErr;
    if (passwordErr) nextErrors.password = passwordErr;

    if (Object.keys(nextErrors).length > 0) {
      setFieldErrors(nextErrors);
      return;
    }

    setFieldErrors({});
    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });
      navigate("/dashboard");
    } catch (err) {
      setError(
        extractApiError(
          err,
          "Registration failed. Please check all required fields.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div>
          <div className="auth-showcase-badge">
            <Wallet size={16} />
            <span>LedgerFlow Personal Finance</span>
          </div>
          <h1
            style={{
              fontSize: "2.25rem",
              lineHeight: 1.18,
              margin: "1.5rem 0 0.75rem",
            }}
          >
            Start tracking smarter in under a minute.
          </h1>
          <p style={{ color: "rgba(255, 255, 255, 0.8)", maxWidth: 420 }}>
            Create your free personal workspace with custom categories, search,
            filters, and monthly budget goals.
          </p>
          <ul className="auth-feature-list">
            <li>
              <CheckCircle2 size={18} color="#5eead4" />
              <span>Custom categories with brand color tags</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#5eead4" />
              <span>Filter by category, date range, or notes</span>
            </li>
            <li>
              <CheckCircle2 size={18} color="#5eead4" />
              <span>One-click CSV export anytime</span>
            </li>
          </ul>
        </div>
        <p
          style={{
            fontSize: "0.82rem",
            color: "rgba(255, 255, 255, 0.65)",
            margin: 0,
          }}
        >
          Your financial data stays private to your account
        </p>
      </section>

      <section className="auth-panel">
        <div className="card auth-card">
          <h2 style={{ margin: "0 0 0.25rem", fontSize: "1.5rem" }}>
            Create account
          </h2>
          <p className="muted" style={{ margin: "0 0 1.25rem" }}>
            Set up your personal expense tracker
          </p>

          {error && <div className="error-text">{error}</div>}

          <form onSubmit={handleSubmit} noValidate>
            <div className="form-group">
              <label htmlFor="register-name">Full Name</label>
              <div style={{ position: "relative" }}>
                <User
                  size={16}
                  style={{
                    position: "absolute",
                    left: 11,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#64748b",
                  }}
                />
                <input
                  id="register-name"
                  className={fieldErrors.name ? "input-error" : ""}
                  style={{ paddingLeft: "2.2rem" }}
                  placeholder="Alex Morgan"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name)
                      setFieldErrors((prev) => ({ ...prev, name: "" }));
                  }}
                  required
                />
              </div>
              {fieldErrors.name && (
                <span className="field-error">{fieldErrors.name}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="register-email">Email</label>
              <div style={{ position: "relative" }}>
                <Mail
                  size={16}
                  style={{
                    position: "absolute",
                    left: 11,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#64748b",
                  }}
                />
                <input
                  id="register-email"
                  type="email"
                  className={fieldErrors.email ? "input-error" : ""}
                  style={{ paddingLeft: "2.2rem" }}
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (fieldErrors.email)
                      setFieldErrors((prev) => ({ ...prev, email: "" }));
                  }}
                  required
                />
              </div>
              {fieldErrors.email && (
                <span className="field-error">{fieldErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="register-password">Password</label>
              <div style={{ position: "relative" }}>
                <Lock
                  size={16}
                  style={{
                    position: "absolute",
                    left: 11,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "#64748b",
                  }}
                />
                <input
                  id="register-password"
                  type="password"
                  className={fieldErrors.password ? "input-error" : ""}
                  style={{ paddingLeft: "2.2rem" }}
                  placeholder="e.g. Secure@123"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password)
                      setFieldErrors((prev) => ({ ...prev, password: "" }));
                  }}
                  required
                />
              </div>
              {fieldErrors.password && (
                <span className="field-error">{fieldErrors.password}</span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: "100%", marginTop: "0.25rem" }}
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p
            className="muted"
            style={{ marginTop: "1.15rem", textAlign: "center" }}
          >
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </section>
    </div>
  );
}
