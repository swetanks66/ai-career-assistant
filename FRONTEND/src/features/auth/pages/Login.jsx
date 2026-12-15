import React, { useState } from "react";
import "../auth.form.scss";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";

const Login = () => {
  const { loading, handleLogin } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handlesubmit = async (e) => {
    e.preventDefault();
    await handleLogin({ email, password });
    navigate("/");
  };

  if (loading) {
    return (
      <main className="auth-shell">
        <div className="auth-card">
          <div className="auth-card__header">
            <span className="auth-card__label">Loading</span>
            <h1>Preparing your dashboard...</h1>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="auth-card__label">Welcome back</span>
          <h1>Login to your account</h1>
          <p>Continue building your interview strategy.</p>
        </div>

        <form className="auth-form" onSubmit={handlesubmit}>
          <label className="auth-field">
            <span>Email</span>
            <input
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              id="email"
              name="email"
              placeholder="Enter your email address"
              autoComplete="email"
            />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <input
              onChange={(e) => setPassword(e.target.value)}
              type="password"
              id="password"
              name="password"
              placeholder="Enter your password here"
              autoComplete="current-password"
            />
          </label>

          <button className="auth-button" type="submit" disabled={loading}>
            Login
          </button>
        </form>

        <p className="auth-footer">
          <Link to="/forgot-password">Forgot your password?</Link>
        </p>
        <p className="auth-footer">
          Don’t have an account? <Link to="/register">Create one</Link>
        </p>
      </div>
    </main>
  );
};

export default Login;
