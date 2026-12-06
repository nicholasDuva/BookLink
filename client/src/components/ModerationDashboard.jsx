import React, { useState, useEffect } from "react";
import PropTypes from "prop-types";

export default function ModerationDashboard({ user }) {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  const fetchReports = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/admin/reports", {
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error(
          "Failed to load moderation queue. Ensure you have admin access.",
        );
      }

      const data = await response.json();
      setReports(data.queue || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const handleRemoveListing = async (listingId) => {
    if (
      !window.confirm(
        "Are you sure you want to remove this listing from public view?",
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/listings/${listingId}/remove`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ reason: "Campus policy violation" }),
      });

      if (!response.ok) {
        throw new Error("Failed to remove listing.");
      }

      setActionMessage(`Listing ${listingId} removed successfully.`);
      fetchReports();
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSuspendUser = async (userId) => {
    if (
      !window.confirm(
        "Are you sure you want to suspend this user? Active sessions will be revoked.",
      )
    ) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/users/${userId}/suspend`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to suspend user.");
      }

      setActionMessage(`User account suspended successfully.`);
      fetchReports();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!user || (user.role !== "admin" && user.role !== "moderator")) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-red-50 text-lu-crimson border-l-4 border-lu-crimson">
        <h2 className="text-xl font-bold">Access Denied</h2>
        <p className="text-sm mt-1">
          You do not have administrative permissions to view the moderation
          console.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto bg-white border border-lu-border border-t-4 border-t-lu-cobalt p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-4 border-b border-lu-border">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-lu-cobalt">
            Moderation Console
          </h2>
          <span className="lu-gold-rule mt-2" />
          <p className="text-sm text-lu-muted mt-2">
            Review reported listings and take administrative action.
          </p>
        </div>
        <button
          type="button"
          onClick={fetchReports}
          className="px-3.5 py-2 bg-white text-lu-cobalt border border-lu-cobalt hover:bg-lu-cobalt hover:text-white text-xs font-bold uppercase tracking-wider rounded-[2px] transition-colors"
        >
          Refresh Queue
        </button>
      </div>

      {actionMessage && (
        <div className="mb-4 p-3 bg-emerald-50 text-emerald-900 border-l-4 border-lu-laurel text-sm">
          {actionMessage}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 text-lu-crimson border-l-4 border-lu-crimson text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-lu-muted py-8 text-center">
          Loading reports queue...
        </p>
      ) : reports.length === 0 ? (
        <p className="text-sm text-lu-muted py-8 text-center bg-lu-bg border border-lu-border">
          No active policy reports in queue.
        </p>
      ) : (
        <div className="overflow-x-auto border border-lu-border">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="bg-[#f2f4f7] border-b border-lu-border-strong text-lu-navy text-xs uppercase tracking-wider">
                <th className="p-3.5 font-bold">Report ID</th>
                <th className="p-3.5 font-bold">Reason</th>
                <th className="p-3.5 font-bold">Listing / User</th>
                <th className="p-3.5 font-bold">Status</th>
                <th className="p-3.5 font-bold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lu-border">
              {reports.map((report) => (
                <tr key={report.report_id} className="hover:bg-lu-bg/70">
                  <td className="p-3.5 text-lu-muted font-mono text-xs">
                    {report.report_id}
                  </td>
                  <td className="p-3.5">
                    <span className="font-semibold text-lu-ink">
                      {report.reason_category}
                    </span>
                    {report.description && (
                      <p className="text-xs text-lu-muted mt-0.5">
                        {report.description}
                      </p>
                    )}
                  </td>
                  <td className="p-3.5">
                    {report.listing_title && (
                      <p className="font-semibold text-lu-ink">
                        Title: {report.listing_title}
                      </p>
                    )}
                    {report.reported_user_email && (
                      <p className="text-xs text-lu-muted">
                        User: {report.reported_user_email}
                      </p>
                    )}
                  </td>
                  <td className="p-3.5">
                    <span
                      className={`inline-block px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide border rounded-[2px] ${
                        report.report_status === "action_taken"
                          ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                          : "bg-lu-gold-soft text-[#7a5a00] border-lu-gold-dark/50"
                      }`}
                    >
                      {report.report_status}
                    </span>
                  </td>
                  <td className="p-3.5 text-right space-x-2 whitespace-nowrap">
                    {report.listing_id &&
                      report.listing_status !== "removed" && (
                        <button
                          type="button"
                          onClick={() => handleRemoveListing(report.listing_id)}
                          className="px-3 py-1.5 bg-lu-gold hover:bg-lu-gold-dark text-[#111111] border border-lu-gold-dark text-xs font-bold uppercase tracking-wider rounded-[2px] transition-colors"
                        >
                          Remove Listing
                        </button>
                      )}
                    {report.reported_user_id &&
                      report.user_status !== "suspended" && (
                        <button
                          type="button"
                          onClick={() =>
                            handleSuspendUser(report.reported_user_id)
                          }
                          className="px-3 py-1.5 bg-lu-crimson hover:bg-lu-crimson-dark text-white border border-lu-crimson-dark text-xs font-bold uppercase tracking-wider rounded-[2px] transition-colors"
                        >
                          Suspend Account
                        </button>
                      )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

ModerationDashboard.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string,
    email: PropTypes.string,
    role: PropTypes.string,
  }),
};
