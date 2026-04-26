import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();

  const [isSignup, setIsSignup] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "manager",
  });

  const onChange = (event) => {
    setFormData((prev) => ({
      ...prev,
      [event.target.name]: event.target.value,
    }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isSignup) {
        await register(formData);
      } else {
        await login(formData.email, formData.password);
      }
      navigate("/");
    } catch (apiError) {
      if (!apiError?.response) {
        setError(
          "Cannot reach server. Please make sure backend is running on port 5050.",
        );
      } else {
        setError(apiError?.response?.data?.message || "Authentication failed.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const useDemoAccount = () => {
    setFormData((prev) => ({
      ...prev,
      email: "admin@atlasinventory.com",
      password: "Admin@123",
    }));
    setIsSignup(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <p className="brand-tag">Enterprise Inventory Suite</p>
        <h1>
          {isSignup
            ? "Create workspace account"
            : "Sign in to your command center"}
        </h1>
        <p>
          Real-time inventory intelligence for warehouses, storefronts, and
          procurement teams.
        </p>

        <div className="helper-card">
          <strong>Quick Demo Access</strong>
          <p>Run backend seeder once, then use prefilled admin credentials.</p>
          <button
            type="button"
            className="secondary-btn"
            onClick={useDemoAccount}
          >
            Use Demo Login
          </button>
        </div>

        <form onSubmit={onSubmit}>
          {isSignup && (
            <input
              name="name"
              value={formData.name}
              onChange={onChange}
              placeholder="Full name"
              required
            />
          )}
          <input
            name="email"
            type="email"
            value={formData.email}
            onChange={onChange}
            placeholder="Work email"
            required
          />
          <input
            name="password"
            type="password"
            value={formData.password}
            onChange={onChange}
            placeholder="Password"
            required
          />

          {isSignup && (
            <select name="role" value={formData.role} onChange={onChange}>
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="staff">Staff</option>
            </select>
          )}

          {error && <p className="error-text">{error}</p>}
          <button type="submit" className="primary-btn" disabled={submitting}>
            {submitting
              ? "Please wait..."
              : isSignup
                ? "Create Account"
                : "Sign In"}
          </button>
        </form>

        <button
          type="button"
          className="text-btn"
          onClick={() => setIsSignup((prev) => !prev)}
        >
          {isSignup
            ? "Already have an account? Sign in"
            : "Need access? Register now"}
        </button>
      </div>
    </div>
  );
};

export default LoginPage;
