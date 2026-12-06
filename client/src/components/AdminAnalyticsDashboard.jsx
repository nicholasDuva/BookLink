import React, { useState, useEffect } from "react";

export default function AdminAnalyticsDashboard() {
  const [range, setRange] = useState("monthly");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchAnalytics(range);
  }, [range]);

  const fetchAnalytics = async (selectedRange) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/analytics?range=${selectedRange}`, {
        headers: { "Content-Type": "application/json" },
      });
      if (!res.ok) throw new Error("Failed to load platform analytics.");
      const json = await res.json();
      setData(json);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleExportCSV = () => {
    if (!data || !data.timeSeries) return;

    const headers = ["Period", "New Users", "Active Listings", "Items Sold"];
    const rows = data.timeSeries.map((row) => [
      new Date(row.period).toLocaleDateString(),
      row.new_users,
      row.active_listings,
      row.items_sold,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `analytics_report_${range}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm text-lu-muted font-medium">
        Loading analytics dashboard...
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-lu-crimson border-l-4 border-lu-crimson text-sm">
        {error}
      </div>
    );
  }

  const { totals, timeSeries } = data;

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header & Range Controls */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-lu-border pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-lu-cobalt">
            Platform Analytics
          </h2>
          <span className="lu-gold-rule mt-2" />
          <p className="text-sm text-lu-muted mt-2">
            Track user growth, active inventory, and completed sales.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex border border-lu-border-strong bg-white rounded-[2px]">
            {["weekly", "monthly", "semester"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRange(r)}
                className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${
                  range === r
                    ? "bg-lu-cobalt text-white"
                    : "text-lu-ink hover:bg-lu-bg"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={handleExportCSV}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#111111] bg-lu-gold hover:bg-lu-gold-dark border border-lu-gold-dark rounded-[2px] transition-colors inline-flex items-center gap-1.5"
          >
            <svg
              className="w-3.5 h-3.5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 4v12m0 0l-4-4m4 4l4-4M4 20h16"
              />
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* Summary Metric Cards (Lakehead color-coded top border cards) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-white p-5 border border-lu-border border-t-4 border-t-lu-cobalt">
          <span className="text-xs font-bold text-lu-muted uppercase tracking-wider">
            Total Registered Users
          </span>
          <div className="text-3xl font-bold text-lu-navy mt-2">
            {totals?.total_registered_users || 0}
          </div>
        </div>

        <div className="bg-white p-5 border border-lu-border border-t-4 border-t-lu-gold">
          <span className="text-xs font-bold text-lu-muted uppercase tracking-wider">
            Active Listings
          </span>
          <div className="text-3xl font-bold text-lu-cobalt mt-2">
            {totals?.total_active_listings || 0}
          </div>
        </div>

        <div className="bg-white p-5 border border-lu-border border-t-4 border-t-lu-laurel">
          <span className="text-xs font-bold text-lu-muted uppercase tracking-wider">
            Items Sold
          </span>
          <div className="text-3xl font-bold text-lu-laurel mt-2">
            {totals?.total_items_sold || 0}
          </div>
        </div>
      </div>

      {/* Trend Table */}
      <div className="bg-white border border-lu-border">
        <div className="bg-lu-navy text-white px-5 py-3.5">
          <h3 className="text-base font-semibold">
            Aggregated Time Series Metrics
          </h3>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm text-lu-ink">
            <thead>
              <tr className="border-b border-lu-border-strong bg-[#f2f4f7] text-lu-navy text-xs uppercase tracking-wider">
                <th className="py-3 px-4 font-bold">Period</th>
                <th className="py-3 px-4 font-bold">New Registrations</th>
                <th className="py-3 px-4 font-bold">Active Listings</th>
                <th className="py-3 px-4 font-bold">Completed Sales</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-lu-border">
              {timeSeries && timeSeries.length > 0 ? (
                timeSeries.map((row, idx) => (
                  <tr key={idx} className="hover:bg-lu-bg/70">
                    <td className="py-3 px-4 font-semibold text-lu-ink">
                      {new Date(row.period).toLocaleDateString(undefined, {
                        year: "numeric",
                        month: "short",
                        day: "numeric",
                      })}
                    </td>
                    <td className="py-3 px-4">{row.new_users}</td>
                    <td className="py-3 px-4">{row.active_listings}</td>
                    <td className="py-3 px-4 text-lu-laurel font-bold">
                      {row.items_sold}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="4"
                    className="py-6 text-center text-sm text-lu-muted"
                  >
                    No metric data available for this range.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
