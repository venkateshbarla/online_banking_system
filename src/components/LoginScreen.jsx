import { useState } from "react";

export function LoginScreen({ onLoginSuccess, onError }) {
  const [email, setEmail] = useState("venkatesh@nexa.bank");
  const [password, setPassword] = useState("Password123!");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const newErrors = {};
    if (!email) {
      newErrors.email = "Email address is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!password) {
      newErrors.password = "Password is required";
    } else if (password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const contentType = response.headers.get("content-type");
      let data = {};
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        const text = await response.text();
        try {
          data = JSON.parse(text);
        } catch {
          data = { success: false, message: "Invalid server response format" };
        }
      }

      if (data.success) {
        onLoginSuccess(data);
      } else {
        const msg = data.message || "Authentication failed. Please check your credentials.";
        setErrors((prev) => ({ ...prev, server: msg }));
        if (onError) onError(msg);
      }
    } catch (err) {
      console.error("Login API request error:", err);
      const msg = "Unable to connect to Nexa Security Gateway. Please try again.";
      setErrors((prev) => ({ ...prev, server: msg }));
      if (onError) onError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDemoFill = () => {
    setEmail("venkatesh@nexa.bank");
    setPassword("Password123!");
    setErrors({});
  };

  return (
    <div className="login-screen-wrapper">
      <div className="login-card">
        {/* BRAND HEADER */}
        <div className="login-brand">
          <div className="login-logo">N</div>
          <h2>Nexa Digital Bank</h2>
          <p>Secure Online Portal & Financial Hub</p>
        </div>

        {/* SECURITY ENCRYPTION BADGE */}
        <div className="security-badge">
          <span>🔒</span>
          <span>256-Bit SSL Encrypted Session</span>
        </div>

        {/* SERVER ERROR ALERT */}
        {errors.server && (
          <div className="login-error-alert" role="alert">
            <span>⚠️</span>
            <span>{errors.server}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          {/* EMAIL FIELD */}
          <div className="form-group">
            <label htmlFor="login-email">Account Email Address</label>
            <div className="input-with-icon">
              <span className="field-icon">✉</span>
              <input
                id="login-email"
                type="email"
                placeholder="name@nexa.bank"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (errors.email) setErrors((prev) => ({ ...prev, email: null }));
                }}
                className={errors.email ? "input-error" : ""}
                disabled={isSubmitting}
                autoComplete="email"
              />
            </div>
            {errors.email && <span className="error-text">{errors.email}</span>}
          </div>

          {/* PASSWORD FIELD */}
          <div className="form-group">
            <div className="label-row">
              <label htmlFor="login-password">Security Password</label>
            </div>
            <div className="input-with-icon">
              <span className="field-icon">🔑</span>
              <input
                id="login-password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password) setErrors((prev) => ({ ...prev, password: null }));
                }}
                className={errors.password ? "input-error" : ""}
                disabled={isSubmitting}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="toggle-password-btn"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
            {errors.password && <span className="error-text">{errors.password}</span>}
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            className="login-submit-btn"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <span className="btn-loading">
                <span className="spinner-icon">⏳</span>
                Authenticating...
              </span>
            ) : (
              <span>Sign In to Banking Portal →</span>
            )}
          </button>
        </form>

        {/* DEMO ACCELERATOR HELPERS */}
        <div className="demo-fill-box">
          <small>Demo Quick Login Credentials:</small>
          <div className="demo-btns">
            <button type="button" onClick={handleDemoFill}>
              Auto-Fill Primary Account (venkatesh@nexa.bank)
            </button>
          </div>
        </div>

        <div className="login-footer">
          <p>© 2026 Nexa Digital Banking Corporation. All rights reserved.</p>
        </div>
      </div>
    </div>
  );
}

export default LoginScreen;
