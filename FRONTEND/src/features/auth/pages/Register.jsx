import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import "../auth.form.scss";
import { useAuth } from "../hooks/useAuth";

const Register = () => {
  const navigate = useNavigate();
  const [username, setUserame] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { loading, handleRegister } = useAuth();

  const handlesubmit = async (e) => {
    e.preventDefault();
    await handleRegister({ username, email, password });
    navigate("/");
  };

  if (loading) {
    return (
      <main className="auth-shell">
        <div className="auth-card">
          <div className="auth-card__header">
            <span className="auth-card__label">Loading</span>
            <h1>Creating your account...</h1>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="auth-card__label">Get started</span>
          <h1>Create your account</h1>
          <p>Set up a profile and start preparing for your next role.</p>
        </div>

        <form className="auth-form" onSubmit={handlesubmit}>
          <label className="auth-field">
            <span>Username</span>
            <input
              onChange={(e) => setUserame(e.target.value)}
              type="text"
              id="username"
              name="username"
              placeholder="Enter your username"
              autoComplete="username"
            />
          </label>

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
              autoComplete="new-password"
            />
          </label>

          <button className="auth-button" type="submit" disabled={loading}>
            Register
          </button>
        </form>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </main>
  );
};

export default Register;
