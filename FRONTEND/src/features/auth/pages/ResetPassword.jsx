import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import "../auth.form.scss";
import { resetPassword } from "../services/auth.api";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (password !== confirmation) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      await resetPassword({ token, password });
      navigate("/login", { state: { message: "Password reset successfully. Please log in." } });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Unable to reset your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <div className="auth-card">
        <div className="auth-card__header">
          <span className="auth-card__label">New password</span>
          <h1>Reset your password</h1>
          <p>Choose a new password with at least 8 characters.</p>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          <label className="auth-field">
            <span>New password</span>
            <input type="password" required minLength={8} value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="new-password" />
          </label>
          <label className="auth-field">
            <span>Confirm password</span>
            <input type="password" required minLength={8} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} autoComplete="new-password" />
          </label>
          <button className="auth-button" type="submit" disabled={loading}>
            {loading ? "Resetting..." : "Reset password"}
          </button>
        </form>
        {error && <p className="auth-error" role="alert">{error}</p>}
        <p className="auth-footer"><Link to="/login">Back to login</Link></p>
      </div>
    </main>
  );
};

export default ResetPassword;
