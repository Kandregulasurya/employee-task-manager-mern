import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import {
  FiArrowRight,
  FiEye,
  FiEyeOff,
  FiLock,
  FiUserPlus,
} from "react-icons/fi";
import API from "../api/axios";
import { useAuth } from "../context/auth";
import { getErrorMessage } from "../utils/apiError";
import "../styles/login.css";

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  role: "Employee",
};

const Register = () => {
  const [form, setForm] = useState(initialForm);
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

    if (!form.name.trim()) {
      nextErrors.name = "Full name is required";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      nextErrors.email = "Enter a valid email address";
    }

    if (form.password.length < 6) {
      nextErrors.password = "Use at least 6 characters";
    }

    if (form.confirmPassword !== form.password) {
      nextErrors.confirmPassword = "Passwords do not match";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleRegister = async (event) => {
    event.preventDefault();
    if (submitting || !validate()) return;

    setSubmitting(true);

    try {
      const res = await API.post("/auth/register", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        role: form.role,
      });

      login(res.data);
      toast.success("Account created successfully!");
      navigate(res.data.role === "HR" ? "/hr" : "/employee", {
        replace: true,
      });
    } catch (error) {
      const message = getErrorMessage(error, "Registration failed");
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
            <h1>Start managing work the simple way.</h1>
            <p>
              Create your account, assign tasks, and watch progress happen in
              one organised workspace.
            </p>

            <ul className="auth-features">
              <li>
                <span>🚀</span> Set up in under a minute
              </li>
              <li>
                <span>🛡️</span> Passwords securely hashed
              </li>
              <li>
                <span>💬</span> Built-in success notifications
              </li>
            </ul>
          </div>

          <p className="auth-aside-footer">
            © {new Date().getFullYear()} TaskFlow. Built for productive teams.
          </p>
        </aside>

        <section className="auth-card">
          <div className="auth-card-header">
            <h2>Create an account</h2>
            <p>Join your team's workspace in a few seconds.</p>
          </div>

          {errors.form && (
            <div className="auth-alert" role="alert">
              <FiLock aria-hidden="true" style={{ marginTop: 2 }} />
              <span>{errors.form}</span>
            </div>
          )}

          <form className="auth-form" onSubmit={handleRegister} noValidate>
            <div className="field">
              <label htmlFor="register-name">Full name</label>
              <input
                id="register-name"
                name="name"
                placeholder="Jane Doe"
                autoComplete="name"
                value={form.name}
                onChange={updateField("name")}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={
                  errors.name ? "register-name-error" : undefined
                }
              />
              {errors.name && (
                <span className="field-error" id="register-name-error">
                  {errors.name}
                </span>
              )}
            </div>

            <div className="field">
              <label htmlFor="register-email">Email address</label>
              <input
                id="register-email"
                type="email"
                name="email"
                placeholder="you@company.com"
                autoComplete="email"
                value={form.email}
                onChange={updateField("email")}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? "register-email-error" : undefined
                }
              />
              {errors.email && (
                <span className="field-error" id="register-email-error">
                  {errors.email}
                </span>
              )}
            </div>

            <div className="auth-row">
              <div className="field">
                <label htmlFor="register-password">Password</label>
                <div className="password-wrap">
                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Min. 6 characters"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={updateField("password")}
                    aria-invalid={Boolean(errors.password)}
                    aria-describedby={
                      errors.password ? "register-password-error" : undefined
                    }
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword((visible) => !visible)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    title={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <FiEyeOff /> : <FiEye />}
                  </button>
                </div>
                {errors.password && (
                  <span className="field-error" id="register-password-error">
                    {errors.password}
                  </span>
                )}
              </div>

              <div className="field">
                <label htmlFor="register-confirm">Confirm password</label>
                <input
                  id="register-confirm"
                  type={showPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Repeat password"
                  autoComplete="new-password"
                  value={form.confirmPassword}
                  onChange={updateField("confirmPassword")}
                  aria-invalid={Boolean(errors.confirmPassword)}
                  aria-describedby={
                    errors.confirmPassword
                      ? "register-confirm-error"
                      : undefined
                  }
                />
                {errors.confirmPassword && (
                  <span className="field-error" id="register-confirm-error">
                    {errors.confirmPassword}
                  </span>
                )}
              </div>
            </div>

            <div className="field">
              <label htmlFor="register-role">I am joining as</label>
              <select
                id="register-role"
                name="role"
                value={form.role}
                onChange={updateField("role")}
              >
                <option value="Employee">Employee</option>
                <option value="HR">HR Manager</option>
              </select>
            </div>

            <button
              type="submit"
              className="btn btn-block auth-submit"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner" aria-hidden="true" /> Creating
                  account...
                </>
              ) : (
                <>
                  <FiUserPlus aria-hidden="true" /> Create account
                  <FiArrowRight aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <button type="button" onClick={() => navigate("/")}>
              Sign in
            </button>
          </p>
        </section>
      </div>
    </main>
  );
};

export default Register;
