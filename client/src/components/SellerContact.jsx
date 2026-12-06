import React, { useState } from "react";
import PropTypes from "prop-types";

export default function SellerContact({ listingId, user, onOpenAuth }) {
  const [email, setEmail] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle clicking "Show Contact Info"
  const handleRevealContact = async () => {
    // If not logged in, trigger auth modal prompt
    if (!user) {
      if (onOpenAuth) onOpenAuth("login");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `http://localhost:5001/api/listings/${listingId}/contact`,
        {
          credentials: "include",
        },
      );

      if (!response.ok) {
        throw new Error("Unable to retrieve seller contact information.");
      }

      const data = await response.json();
      setEmail(data.email);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-4 bg-lu-ice-soft border border-lu-cobalt/20 border-l-4 border-l-lu-cobalt rounded-[2px] mt-4">
      <h4 className="text-xs font-bold uppercase tracking-wider text-lu-cobalt mb-2">
        Seller Contact
      </h4>

      {/* Unauthenticated View / Initial Masked State */}
      {!email && (
        <div className="flex flex-col items-start gap-2.5">
          <p className="text-xs text-lu-muted">
            {user
              ? "Contact email is protected against scrapers."
              : "Log in with your Lakehead account to contact the seller."}
          </p>

          <button
            type="button"
            onClick={handleRevealContact}
            disabled={loading}
            className="px-4 py-2 bg-lu-cobalt hover:bg-lu-navy text-white text-xs font-bold uppercase tracking-wider border border-lu-navy rounded-[2px] transition-colors disabled:opacity-50"
          >
            {loading
              ? "Fetching..."
              : user
                ? "Show Contact Info"
                : "Log in to view contact info"}
          </button>

          {error && <p className="text-xs text-lu-crimson mt-1">{error}</p>}
        </div>
      )}

      {/* Authenticated Revealed Email State */}
      {email && (
        <div className="flex items-center gap-2 text-sm text-lu-ink">
          <svg
            className="w-4 h-4 text-lu-cobalt shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <rect x="3" y="5" width="18" height="14" rx="1" />
            <path d="M3 7l9 6 9-6" />
          </svg>
          <a
            href={`mailto:${email}`}
            className="font-semibold text-lu-cobalt hover:text-lu-navy hover:underline cursor-pointer"
          >
            {email}
          </a>
        </div>
      )}
    </div>
  );
}

SellerContact.propTypes = {
  listingId: PropTypes.string.isRequired,
  user: PropTypes.shape({
    id: PropTypes.string,
    email: PropTypes.string,
  }),
  onOpenAuth: PropTypes.func,
};
