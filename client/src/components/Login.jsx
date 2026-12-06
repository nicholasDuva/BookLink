import React, { useState } from "react";
import PropTypes from "prop-types";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // US-02: Handle student login
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    // 1. Validate required fields
    if (!email.trim() || !password) {
      setError("Email and password are required.");
      return;
    }

    setLoading(true);

    try {
      // 2. Send login request to the backend
      const response = await fetch("http://localhost:5001/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          email: email.toLowerCase().trim(),
          password,
        }),
      });

      const data = await response.json();

      // 3. Handle unsuccessful login
      if (!response.ok) {
        throw new Error(data.error || "Login failed.");
      }

      // 4. Notify the parent component about successful login
      if (onLogin) {
        onLogin(data.user);
      }

      // 5. Clear the password field
      setPassword("");
    } catch (err) {
      setError(err.message || "Unable to log in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <h2 className="text-xl font-bold text-lu-cobalt mb-1">
        Login to BookLink
      </h2>
      <span className="lu-gold-rule mb-3" />

      <p className="text-sm text-lu-muted mb-5">
        Sign in using your Lakehead University student account
      </p>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border-l-4 border-lu-crimson text-lu-crimson text-sm">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-bold uppercase tracking-wider text-lu-ink mb-1.5"
          >
            Lakehead Email
          </label>

          <input
            id="login-email"
            type="email"
            required
            autoComplete="username"
            placeholder="username@lakeheadu.ca"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-sm text-lu-ink"
          />
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-xs font-bold uppercase tracking-wider text-lu-ink mb-1.5"
          >
            Password
          </label>

          <input
            id="login-password"
            type="password"
            required
            autoComplete="current-password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-sm text-lu-ink"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 bg-lu-cobalt hover:bg-lu-navy text-white text-xs font-bold uppercase tracking-wider py-2.5 px-4 border border-lu-navy rounded-[2px] transition-colors disabled:opacity-50"
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>
    </div>
  );
}

Login.propTypes = {
  onLogin: PropTypes.func,
};
