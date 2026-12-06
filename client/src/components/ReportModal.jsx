import React, { useState } from "react";
import PropTypes from "prop-types";

const CATEGORIES = [
  "Scam / Fraud",
  "Inappropriate Behavior / Harassment",
  "Misleading Listing Details",
  "Spam or Duplicate",
  "Other Policy Violation",
];

export default function ReportModal({
  isOpen,
  onClose,
  targetType, // 'listing' or 'profile'
  targetId,
  targetTitle,
  onReportSubmitted,
}) {
  const [reasonCategory, setReasonCategory] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reasonCategory) {
      setError("Please select a category for this report.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const payload = {
        reportedListingId: targetType === "listing" ? targetId : null,
        reportedUserId: targetType === "profile" ? targetId : null,
        reasonCategory,
        description,
      };

      const res = await fetch("/api/reports", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const contentType = res.headers ? res.headers.get("content-type") : null;
      const data =
        contentType && contentType.includes("application/json")
          ? await res.json()
          : {};

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit report.");
      }

      setSubmitted(true);
      if (onReportSubmitted) onReportSubmitted(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setSubmitted(false);
    setReasonCategory("");
    setDescription("");
    setError("");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="w-full max-w-md rounded-[4px] bg-white border border-lu-border-strong border-t-4 border-t-lu-crimson p-6 shadow-xl">
        {submitted ? (
          <div className="text-center py-4 space-y-3">
            <div className="w-11 h-11 mx-auto rounded-full bg-emerald-50 border border-lu-laurel/30 text-lu-laurel flex items-center justify-center">
              <svg
                className="w-6 h-6"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-lu-cobalt">Report Logged</h3>
            <p className="text-sm text-lu-muted">
              Thank you. Your report has been submitted for moderation review.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-4 w-full rounded-[2px] bg-lu-cobalt border border-lu-navy py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-lu-navy"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex justify-between items-center border-b border-lu-border pb-3">
              <h3 className="text-lg font-bold text-lu-cobalt">
                Report Suspicious{" "}
                {targetType === "profile" ? "Profile" : "Listing"}
              </h3>
              <button
                type="button"
                onClick={handleClose}
                aria-label="Close report modal"
                className="text-lu-muted hover:text-lu-ink text-lg font-bold px-1"
              >
                ✕
              </button>
            </div>

            {targetTitle && (
              <p className="text-xs text-lu-muted font-medium bg-lu-bg px-3 py-2 border border-lu-border rounded-[2px]">
                Target:{" "}
                <span className="text-lu-ink font-semibold">{targetTitle}</span>
              </p>
            )}

            {error && (
              <div className="p-3 text-xs text-lu-crimson bg-red-50 border-l-4 border-lu-crimson">
                {error}
              </div>
            )}

            <div>
              <label
                htmlFor="reasonCategory"
                className="block text-xs font-bold uppercase tracking-wider text-lu-ink mb-1.5"
              >
                Violation Category *
              </label>
              <select
                id="reasonCategory"
                value={reasonCategory}
                onChange={(e) => setReasonCategory(e.target.value)}
                className="w-full rounded-[2px] border border-lu-border-strong bg-white p-2 text-sm text-lu-ink focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt"
              >
                <option value="">-- Select a reason --</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="description"
                className="block text-xs font-bold uppercase tracking-wider text-lu-ink mb-1.5"
              >
                Description / Additional Details
              </label>
              <textarea
                id="description"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Provide any context that will help moderators..."
                className="w-full rounded-[2px] border border-lu-border-strong bg-white p-2 text-sm text-lu-ink focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt"
              />
            </div>

            <div className="flex gap-2 pt-2 border-t border-lu-border">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 rounded-[2px] border border-lu-border-strong bg-white py-2.5 text-xs font-bold uppercase tracking-wider text-lu-ink hover:bg-lu-bg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="flex-1 rounded-[2px] bg-lu-crimson border border-lu-crimson-dark py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-lu-crimson-dark disabled:opacity-50"
              >
                {loading ? "Submitting..." : "Submit Report"}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

ReportModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  targetType: PropTypes.oneOf(["listing", "profile"]).isRequired,
  targetId: PropTypes.string.isRequired,
  targetTitle: PropTypes.string,
  onReportSubmitted: PropTypes.func,
};
