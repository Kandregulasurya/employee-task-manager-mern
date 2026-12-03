import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiArrowRight,
  FiCheckCircle,
  FiEye,
  FiEyeOff,
  FiLock,
  FiMail,
} from "react-icons/fi";
import API from "../api/axios";
import { useAuth } from "../context/auth";
import { getErrorMessage } from "../utils/apiError";
import "../styles/login.css";

const Login = () => {
  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const updateField = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    setErrors((prev) => ({ ...prev, [field]: "", form: "" }));
  };

  const validate = () => {
    const nextErrors = {};

    if (!form.email.trim()) {
      nextErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }

    if (!form.password) {
      nextErrors.password = "Password is required";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    if (submitting || !validate()) return;

    setSubmitting(true);

    try {
      const res = await API.post("/auth/login", {
        email: form.email.trim(),
        password: form.password,
      });

      login(res.data);
      toast.success(`Welcome back, ${res.data.name || "there"}!`);
      navigate(res.data.role === "HR" ? "/hr" : "/employee", {
        replace: true,
      });
    } catch (error) {
      const message = getErrorMessage(error, "Invalid credentials");
      setErrors({ form: message });
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main id="main-content" className="auth-page">
      <div className="auth-shell">
        <aside className="auth-aside" aria-hidden="true">
          <div className="auth-brand">
            <span className="auth-brand-logo">✓</span>
            TaskFlow
          </div>

          <div>
            <h1>Keep your team moving forward.</h1>
            <p>
              A focused workspace where HR assigns work and employees track it
              from start to finish.
            </p>

            <ul className="auth-features">
              <li>
                <span>📋</span> Clear, visual task boards
              </li>
              <li>
                <span>⚡</span> Drag-and-drop status updates
              </li>
              <li>
                <span>📊</span> Real-time progress analytics
              </li>
            </ul>
          </div>

          <p className="auth-aside-footer">
            © {new Date().getFullYear()} TaskFlow. Built for productive teams.
          </p>
        </aside>

        <section className="auth-card">
          <div className="auth-card-header">
            <h2>Welcome back</h2>
            <p>Sign in to your workspace to continue.</p>
          </div>

          {errors.form && (
            <div className="auth-alert" role="alert">
              <FiLock aria-hidden="true" style={{ marginTop: 2 }} />
              <span>{errors.form}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleLogin} noValidate>
            <div className="field">
              <label htmlFor="login-email">Email address</label>
              <input
                id="login-email"
                type="email"
                name="email"
                placeholder="you@company.com"
                autoComplete="email"
                value={form.email}
                onChange={updateField("email")}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? "login-email-error" : undefined}
              />
              {errors.email && (
                <span className="field-error" id="login-email-error">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <div className="password-wrap">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={updateField("password")}
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={
                    errors.password ? "login-password-error" : undefined
                  }
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </button>
              </div>
              {errors.password && (
                <span className="field-error" id="login-password-error">
                  {errors.password}
                </span>
              )}
            </div>

            <button
              type="submit"
              className="btn btn-block auth-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner" aria-hidden="true" /> Signing in...
                </>
              ) : (
                <>
                  Sign in <FiArrowRight aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            New here?{" "}
            <button type="button" onClick={() => navigate("/register")}>
              Create an account
            </button>
          </p>

          <p
            style={{
              marginTop: 18,
              fontSize: 12,
              color: "var(--text-muted)",
              display: "flex",
              alignItems: "center",
              gap: 6,
              justifyContent: "center",
            }}
          >
            <FiCheckCircle aria-hidden="true" /> Secure JWT-protected workspace
          </p>
        </section>
      </div>
    </main>
  );
};

export default Login;
