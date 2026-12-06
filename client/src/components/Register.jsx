import React, { useState } from "react";

export default function Register() {
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Clear both banners immediately so stale messages never stay visible
    setError("");
    setSuccess("");

    if (!firstName.trim()) {
      setError("Please enter your first name.");
      return;
    }

    if (!email.toLowerCase().endsWith("@lakeheadu.ca")) {
      setError("Please use an official @lakeheadu.ca email address.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("http://localhost:5001/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          first_name: firstName.trim(),
        }),
      });

      const data = await response.json();

      // Check if the backend sent a 400, 409, or 500 error
      if (!response.ok) {
        throw new Error(data.error || "Failed to register account.");
      }

      // Only set success if response was 201 Created
      setSuccess(
        `Account created! Check ${email.trim()} for a confirmation link, then log in.`,
      );
      setFirstName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    } catch (err) {
      // Ensure the error message renders and success is explicitly wiped
      setSuccess("");
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <h2 className="text-xl font-bold text-lu-cobalt mb-1">
        Create an Account
      </h2>
      <span className="lu-gold-rule mb-3" />
      <p className="text-sm text-lu-muted mb-5">
        Join BookLink with your Lakehead University student email
      </p>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border-l-4 border-lu-crimson text-lu-crimson text-sm">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-4 p-3 bg-emerald-50 border-l-4 border-lu-laurel text-emerald-900 text-sm">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label
            htmlFor="firstName"
            className="block text-xs font-bold uppercase tracking-wider text-lu-ink mb-1.5"
          >
            First Name
          </label>
          <input
            id="firstName"
            type="text"
            required
            maxLength={50}
            autoComplete="given-name"
            placeholder="Your first name"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-sm text-lu-ink"
          />
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-xs font-bold uppercase tracking-wider text-lu-ink mb-1.5"
          >
            Lakehead Email
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder="username@lakeheadu.ca"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-sm text-lu-ink"
          />
        </div>

        <div>
          <label
            htmlFor="password"
            className="block text-xs font-bold uppercase tracking-wider text-lu-ink mb-1.5"
          >
            Password
          </label>
          <input
            id="password"
            type="password"
            required
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-sm text-lu-ink"
          />
        </div>

        <div>
          <label
            htmlFor="confirmPassword"
            className="block text-xs font-bold uppercase tracking-wider text-lu-ink mb-1.5"
          >
            Confirm Password
          </label>
          <input
            id="confirmPassword"
            type="password"
            required
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-sm text-lu-ink"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full mt-2 bg-lu-cobalt hover:bg-lu-navy text-white text-xs font-bold uppercase tracking-wider py-2.5 px-4 border border-lu-navy rounded-[2px] transition-colors disabled:opacity-50"
        >
          {loading ? "Registering..." : "Register"}
        </button>
      </form>
    </div>
  );
}
