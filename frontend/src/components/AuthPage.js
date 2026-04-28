import React, { useState } from "react";
import "./AuthPage.css";

function AuthPage({ onLogin }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [form, setForm] = useState({ name: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    if (mode === "signup") {
      if (!form.name.trim()) { setError("Please enter your name."); return; }
      if (!form.email.includes("@")) { setError("Enter a valid email address."); return; }
      if (form.password.length < 6) { setError("Password must be at least 6 characters."); return; }
      if (form.password !== form.confirm) { setError("Passwords do not match."); return; }
    } else {
      if (!form.email.trim()) { setError("Email is required."); return; }
      if (!form.password.trim()) { setError("Password is required."); return; }
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const userName = mode === "signup" ? form.name : (form.email.split("@")[0]);
      onLogin(userName);
    }, 1400);
  };

  return (
    <div className="auth-root">
      {/* Animated cloud background blobs */}
      <div className="auth-bg">
        <div className="auth-blob auth-blob--1" />
        <div className="auth-blob auth-blob--2" />
        <div className="auth-blob auth-blob--3" />
        <div className="auth-grid" />
      </div>

      {/* Floating cloud particles */}
      <div className="auth-particles">
        {[...Array(8)].map((_, i) => (
          <div key={i} className={`auth-particle auth-particle--${i + 1}`} />
        ))}
      </div>

      <div className="auth-container">
        {/* Logo / Brand */}
        <div className="auth-brand">
          <div className="auth-brand__icon">
            <svg viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="24" cy="24" r="22" fill="url(#brandGrad)" opacity="0.15"/>
              <path d="M34 28a6 6 0 000-12h-1.26A10 10 0 1012.07 26H12a5 5 0 000 10h22a6 6 0 000-12z" fill="url(#cloudGrad)"/>
              <defs>
                <linearGradient id="brandGrad" x1="0" y1="0" x2="48" y2="48">
                  <stop stopColor="#4f8ef7"/>
                  <stop offset="1" stopColor="#7c5cfc"/>
                </linearGradient>
                <linearGradient id="cloudGrad" x1="8" y1="14" x2="40" y2="38">
                  <stop stopColor="#38d9f5"/>
                  <stop offset="0.5" stopColor="#4f8ef7"/>
                  <stop offset="1" stopColor="#7c5cfc"/>
                </linearGradient>
              </defs>
            </svg>
          </div>
          <h1 className="auth-brand__name">DataNimbus</h1>
          <p className="auth-brand__tagline">Enterprise CSV Analytics — Cloud-Powered Intelligence ☁️</p>
        </div>

        {/* Card */}
        <div className="auth-card">
          {/* Tabs */}
          <div className="auth-tabs">
            <button
              id="tab-login"
              className={`auth-tab ${mode === "login" ? "auth-tab--active" : ""}`}
              onClick={() => { setMode("login"); setError(""); }}
            >
              Sign In
            </button>
            <button
              id="tab-signup"
              className={`auth-tab ${mode === "signup" ? "auth-tab--active" : ""}`}
              onClick={() => { setMode("signup"); setError(""); }}
            >
              Create Account
            </button>
            <div className={`auth-tab-slider ${mode === "signup" ? "auth-tab-slider--right" : ""}`} />
          </div>

          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            {/* Name — signup only */}
            {mode === "signup" && (
              <div className="auth-field" key="name-field">
                <label className="auth-label" htmlFor="auth-name">Full Name</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">👤</span>
                  <input
                    id="auth-name"
                    className="auth-input"
                    type="text"
                    name="name"
                    placeholder="Jane Doe"
                    value={form.name}
                    onChange={handleChange}
                    autoComplete="name"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="auth-field">
              <label className="auth-label" htmlFor="auth-email">Email Address</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">✉️</span>
                <input
                  id="auth-email"
                  className="auth-input"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div className="auth-field">
              <label className="auth-label" htmlFor="auth-password">Password</label>
              <div className="auth-input-wrap">
                <span className="auth-input-icon">🔒</span>
                <input
                  id="auth-password"
                  className="auth-input"
                  type="password"
                  name="password"
                  placeholder={mode === "signup" ? "Min. 6 characters" : "Enter password"}
                  value={form.password}
                  onChange={handleChange}
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                />
              </div>
            </div>

            {/* Confirm Password — signup only */}
            {mode === "signup" && (
              <div className="auth-field" key="confirm-field">
                <label className="auth-label" htmlFor="auth-confirm">Confirm Password</label>
                <div className="auth-input-wrap">
                  <span className="auth-input-icon">🔑</span>
                  <input
                    id="auth-confirm"
                    className="auth-input"
                    type="password"
                    name="confirm"
                    placeholder="Repeat password"
                    value={form.confirm}
                    onChange={handleChange}
                    autoComplete="new-password"
                  />
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="auth-error" role="alert">
                ⚠️ {error}
              </div>
            )}

            {/* Submit */}
            <button
              id="auth-submit-btn"
              type="submit"
              className={`auth-btn ${loading ? "auth-btn--loading" : ""}`}
              disabled={loading}
            >
              {loading ? (
                <span className="auth-btn__spinner" />
              ) : (
                mode === "login" ? "Sign In to Cloud →" : "Create My Account →"
              )}
            </button>

            {/* Divider hint */}
            <p className="auth-hint">
              {mode === "login"
                ? <>Don't have an account? <button type="button" className="auth-link" onClick={() => setMode("signup")}>Sign up free</button></>
                : <>Already have an account? <button type="button" className="auth-link" onClick={() => setMode("login")}>Sign in</button></>
              }
            </p>
          </form>
        </div>

        {/* Feature badges */}
        <div className="auth-badges">
          <div className="auth-badge">☁️ Cloud Processing</div>
          <div className="auth-badge">🧹 Auto Cleaning</div>
          <div className="auth-badge">📊 Smart Analytics</div>
          <div className="auth-badge">🔒 Secure</div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;
