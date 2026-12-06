import React, { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import { formatPrice } from "./ListingsView";

// US-07: Seller listing management

const STATUS_STYLES = {
  active: "bg-emerald-50 text-emerald-900 border-emerald-300",
  sold: "bg-lu-ice-soft text-lu-cobalt border-lu-cobalt/30",
  removed: "bg-lu-bg text-lu-muted border-lu-border-strong",
};

const STATUS_LABELS = {
  active: "Active",
  sold: "Sold",
  removed: "Removed",
};

// The action shown for moving a listing into each status
const STATUS_ACTIONS = [
  {
    status: "active",
    label: "Mark active",
    className:
      "bg-white border-emerald-600 text-emerald-800 hover:bg-emerald-50 focus:ring-emerald-600",
  },
  {
    status: "sold",
    label: "Mark sold",
    className:
      "bg-white border-lu-cobalt text-lu-cobalt hover:bg-lu-ice-soft focus:ring-lu-cobalt",
  },
  {
    status: "removed",
    label: "Remove",
    className:
      "bg-white border-lu-crimson text-lu-crimson hover:bg-red-50 focus:ring-lu-crimson",
  },
];

const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "sold", label: "Sold" },
  { value: "removed", label: "Removed" },
];

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block px-2 py-0.5 border rounded-[2px] text-[11px] font-semibold uppercase tracking-wide ${
        STATUS_STYLES[status] ||
        "bg-lu-bg text-lu-muted border-lu-border-strong"
      }`}
    >
      {STATUS_LABELS[status] || status}
    </span>
  );
}

StatusBadge.propTypes = {
  status: PropTypes.string.isRequired,
};

function MyListingRow({ listing, updating, onChangeStatus }) {
  const photo = listing.photos?.[0];

  return (
    <li className="flex flex-col sm:flex-row sm:items-center gap-4 bg-white rounded-[2px] border border-lu-border p-4">
      {photo ? (
        <img
          src={photo}
          alt={listing.title}
          className="w-full sm:w-20 h-32 sm:h-20 object-cover rounded-[2px] border border-lu-border"
        />
      ) : (
        <div className="w-full sm:w-20 h-32 sm:h-20 flex items-center justify-center bg-[#f0f3f6] text-lu-muted text-[11px] font-semibold uppercase tracking-wider rounded-[2px] border border-lu-border">
          No photo
        </div>
      )}

      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="font-bold text-lu-cobalt leading-snug">
            {listing.title}
          </h3>
          <StatusBadge status={listing.status} />
        </div>
        <p className="text-sm text-lu-muted">
          {listing.course_code}
          {listing.edition ? ` · ${listing.edition}` : ""}
          {" · "}
          <span className="font-bold text-lu-navy">
            {formatPrice(listing.price)}
          </span>
        </p>
        {listing.removed_by_moderator && (
          <p className="text-xs text-lu-crimson font-medium">
            Removed by a moderator. This listing can&apos;t be changed.
          </p>
        )}
      </div>

      {!listing.removed_by_moderator && (
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label={`Change status of ${listing.title}`}
        >
          {STATUS_ACTIONS.filter(
            (action) => action.status !== listing.status,
          ).map((action) => (
            <button
              key={action.status}
              type="button"
              onClick={() => onChangeStatus(listing, action.status)}
              disabled={updating}
              className={`px-3 py-1.5 text-xs font-bold uppercase tracking-wider border rounded-[2px] focus:outline-none focus:ring-1 disabled:opacity-50 transition-colors ${action.className}`}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </li>
  );
}

MyListingRow.propTypes = {
  listing: PropTypes.object.isRequired,
  updating: PropTypes.bool,
  onChangeStatus: PropTypes.func.isRequired,
};

export default function MyListingsView({ onCreateListing }) {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [updatingId, setUpdatingId] = useState(null);

  const loadListings = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/listings/mine", {
        credentials: "include",
        signal,
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load your listings.");
      }

      setListings(data.listings || []);
    } catch (err) {
      if (err.name !== "AbortError") {
        setError(err.message || "Unable to connect to the server.");
      }
    } finally {
      if (!signal?.aborted) {
        setLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void loadListings(controller.signal);
    return () => controller.abort();
  }, [loadListings]);

  async function handleChangeStatus(listing, status) {
    setUpdatingId(listing.id);
    setError("");
    try {
      const response = await fetch(`/api/listings/${listing.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ status }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error || "Failed to update the listing.");
      }

      setListings((prev) =>
        prev.map((item) =>
          item.id === listing.id
            ? { ...item, status: data.status || status }
            : item,
        ),
      );
    } catch (err) {
      setError(err.message || "Unable to update the listing.");
    } finally {
      setUpdatingId(null);
    }
  }

  const counts = listings.reduce(
    (acc, item) => ({ ...acc, [item.status]: (acc[item.status] || 0) + 1 }),
    { all: listings.length },
  );

  const visible =
    filter === "all"
      ? listings
      : listings.filter((item) => item.status === filter);

  return (
    <section className="max-w-5xl mx-auto">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-4 border-b border-lu-border">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-lu-cobalt">
            My Listings
          </h2>
          <span className="lu-gold-rule mt-2" />
          {!loading && !error && (
            <p className="text-sm text-lu-muted mt-2">
              {counts.active || 0} active · {counts.sold || 0} sold ·{" "}
              {counts.removed || 0} removed
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {onCreateListing && (
            <button
              type="button"
              onClick={onCreateListing}
              className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-lu-cobalt hover:bg-lu-navy text-white border border-lu-navy rounded-[2px] transition-colors"
            >
              + Sell Book
            </button>
          )}
          <button
            type="button"
            onClick={() => void loadListings()}
            disabled={loading}
            className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider bg-white text-lu-cobalt border border-lu-cobalt rounded-[2px] hover:bg-lu-cobalt hover:text-white transition-colors disabled:opacity-50"
          >
            Refresh
          </button>
        </div>
      </div>

      {listings.length > 0 && (
        <div
          className="mb-5 flex flex-wrap gap-2 border-b border-lu-border pb-3"
          role="tablist"
          aria-label="Filter by status"
        >
          {FILTERS.map((option) => (
            <button
              key={option.value}
              type="button"
              role="tab"
              aria-selected={filter === option.value}
              onClick={() => setFilter(option.value)}
              className={`px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider rounded-[2px] border transition-colors ${
                filter === option.value
                  ? "bg-lu-cobalt border-lu-navy text-white"
                  : "bg-white border-lu-border-strong text-lu-ink hover:border-lu-cobalt hover:text-lu-cobalt"
              }`}
            >
              {option.label} ({counts[option.value] || 0})
            </button>
          ))}
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="mb-4 p-3 bg-red-50 border-l-4 border-lu-crimson text-lu-crimson text-sm"
        >
          {error}
        </div>
      )}

      {loading && (
        <p className="text-center text-sm text-lu-muted py-12">
          Loading your listings...
        </p>
      )}

      {!loading && !error && listings.length === 0 && (
        <div className="text-center py-12 bg-white border border-lu-border-strong">
          <p className="text-sm text-lu-muted mb-4">
            You haven&apos;t listed any textbooks yet.
          </p>
          {onCreateListing && (
            <button
              type="button"
              onClick={onCreateListing}
              className="bg-lu-gold hover:bg-lu-gold-dark text-[#111111] px-5 py-2.5 border border-lu-gold-dark rounded-[4px] text-sm font-semibold transition-colors"
            >
              List your first book
            </button>
          )}
        </div>
      )}

      {!loading && listings.length > 0 && visible.length === 0 && (
        <p className="text-center text-sm text-lu-muted py-12 bg-white border border-lu-border-strong">
          No {STATUS_LABELS[filter]?.toLowerCase()} listings.
        </p>
      )}

      {!loading && visible.length > 0 && (
        <ul className="space-y-3">
          {visible.map((listing) => (
            <MyListingRow
              key={listing.id}
              listing={listing}
              updating={updatingId === listing.id}
              onChangeStatus={handleChangeStatus}
            />
          ))}
        </ul>
      )}
    </section>
  );
}

MyListingsView.propTypes = {
  onCreateListing: PropTypes.func,
};
