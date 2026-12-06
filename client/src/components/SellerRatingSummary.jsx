import React, { useEffect, useState } from "react";
import PropTypes from "prop-types";
import ReportModal from "./ReportModal";

export default function SellerRatingSummary({ sellerId, sellerName, user }) {
  const [ratingData, setRatingData] = useState({
    average_rating: 0,
    total_reviews: 0,
    reviews: [],
  });
  const [loading, setLoading] = useState(true);
  const [reportProfileOpen, setReportProfileOpen] = useState(false);

  useEffect(() => {
    if (!sellerId) return;

    const res = fetch(`/api/sellers/${sellerId}/ratings`);
    if (!res || typeof res.then !== "function") {
      setLoading(false);
      return;
    }

    res
      .then((r) => (r && typeof r.json === "function" ? r.json() : {}))
      .then((data) => {
        if (data && typeof data === "object") {
          setRatingData(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [sellerId]);

  if (loading)
    return <div className="text-xs text-lu-muted">Loading ratings...</div>;

  const { average_rating, total_reviews, reviews } = ratingData;

  return (
    <div className="space-y-3">
      {/* Aggregated Indicator */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lu-gold-dark font-bold text-lg">★</span>
          <span className="font-bold text-lu-ink text-base">
            {average_rating > 0 ? average_rating : "New"}
          </span>
          <span className="text-xs text-lu-muted">
            ({total_reviews} {total_reviews === 1 ? "review" : "reviews"})
          </span>
        </div>

        {/* US-11: Report Seller Profile Action */}
        {user && user.id !== sellerId && (
          <button
            type="button"
            onClick={() => setReportProfileOpen(true)}
            className="text-xs text-lu-muted hover:text-lu-crimson underline font-semibold"
          >
            Report Seller
          </button>
        )}
      </div>

      {/* Review History */}
      {reviews.length > 0 && (
        <div className="mt-3 space-y-2 border-t border-lu-border pt-3">
          <h4 className="text-[11px] font-bold text-lu-muted uppercase tracking-wider mb-2">
            Seller Reviews
          </h4>
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-lu-bg p-3 rounded-[2px] border border-lu-border text-xs space-y-1"
            >
              <div className="flex justify-between items-center text-lu-muted">
                <span className="text-lu-gold-dark font-semibold">
                  {"★".repeat(rev.rating)}
                </span>
                <span className="text-lu-muted text-[11px]">
                  {new Date(rev.created_at).toLocaleDateString()}
                </span>
              </div>
              {rev.review_text && (
                <p className="text-lu-ink italic">
                  &quot;{rev.review_text}&quot;
                </p>
              )}
            </div>
          ))}
        </div>
      )}

      {/* US-11: Report Modal Popup */}
      <ReportModal
        isOpen={reportProfileOpen}
        onClose={() => setReportProfileOpen(false)}
        targetType="profile"
        targetId={sellerId}
        targetTitle={sellerName || "User Profile"}
      />
    </div>
  );
}

SellerRatingSummary.propTypes = {
  sellerId: PropTypes.string.isRequired,
  sellerName: PropTypes.string,
  user: PropTypes.object,
};
