import { useState } from "react";
import { Eye, EyeOff, LockKeyhole } from "lucide-react";
import {
  Navigate,
  useNavigate,
} from "react-router-dom";

import { useAuth } from "../context/AuthContext";

function LoginPage() {
  const {
    login,
    isAuthenticated,
    user,
  } = useAuth();

  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] =
    useState(false);

  const [error, setError] = useState("");
  const [submitting, setSubmitting] =
    useState(false);

  if (isAuthenticated) {
    return (
      <Navigate
        to={
          user.role === "SUPERVISOR"
            ? "/supervisor/dashboard"
            : "/intern/dashboard"
        }
        replace
      />
    );
  }

  const handleChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSubmitting(true);

    try {
      const loggedUser = await login(
        form.email,
        form.password
      );

      navigate(
        loggedUser.role === "SUPERVISOR"
          ? "/supervisor/dashboard"
          : "/intern/dashboard",
        { replace: true }
      );
    } catch (requestError) {
      setError(
        requestError.response?.data?.message
          || "Unable to login. Check the backend server."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="login-page">
      <section className="login-brand">
        <div className="brand-icon">
          <LockKeyhole size={34} />
        </div>

        <h1>InternFlow</h1>

        <p>
          Internship Management and Task Tracking
          System
        </p>
      </section>

      <section className="login-card">
        <div className="login-heading">
          <span>Secure workspace</span>
          <h2>Welcome back</h2>
          <p>Enter your account details to continue.</p>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">
            Email address
          </label>

          <input
            id="email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="name@example.com"
            autoComplete="email"
            required
          />

          <label htmlFor="password">
            Password
          </label>

          <div className="password-field">
            <input
              id="password"
              name="password"
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              value={form.password}
              onChange={handleChange}
              placeholder="Enter password"
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="password-toggle"
              onClick={() =>
                setShowPassword((value) => !value)
              }
              aria-label="Toggle password visibility"
            >
              {showPassword
                ? <EyeOff size={19} />
                : <Eye size={19} />}
            </button>
          </div>

          <button
            className="primary-button"
            type="submit"
            disabled={submitting}
          >
            {submitting
              ? "Signing in..."
              : "Sign in"}
          </button>
        </form>
      </section>
    </main>
  );
}

export default LoginPage;