import React, { useState } from "react";
import PropTypes from "prop-types";

export default function RatingModal({
  sellerId,
  sellerEmail,
  isOpen,
  onClose,
  onRatingSubmitted,
}) {
  const [rating, setRating] = useState(5);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const res = await fetch("/api/ratings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sellerId,
          rating,
          reviewText,
        }),
      });

      const contentType = res.headers.get("content-type");
      if (!contentType || !contentType.includes("application/json")) {
        throw new Error("Server returned non-JSON response");
      }

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to submit rating.");
      }

      onRatingSubmitted(data);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="bg-white w-full max-w-md rounded-[4px] border border-lu-border-strong border-t-4 border-t-lu-cobalt shadow-xl overflow-hidden">
        <div className="p-6">
          <h3 className="text-xl font-bold text-lu-cobalt mb-1">
            Rate Student Seller
          </h3>
          <span className="lu-gold-rule mb-3" />
          <p className="text-sm text-lu-muted mb-4">
            Share your exchange experience with{" "}
            <span className="font-semibold text-lu-ink">
              {sellerEmail || "this seller"}
            </span>
            .
          </p>

          {error && (
            <div className="mb-4 p-3 text-sm text-lu-crimson bg-red-50 border-l-4 border-lu-crimson">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-lu-ink uppercase tracking-wider mb-2">
                Star Rating
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="text-2xl focus:outline-none transition-transform hover:scale-110"
                  >
                    <span
                      className={
                        (hoverRating || rating) >= star
                          ? "text-lu-gold-dark"
                          : "text-lu-border-strong"
                      }
                    >
                      ★
                    </span>
                  </button>
                ))}
                <span className="ml-2 text-sm font-bold text-lu-ink">
                  {hoverRating || rating} / 5
                </span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-lu-ink uppercase tracking-wider mb-1.5">
                Written Review (Optional)
              </label>
              <textarea
                rows="3"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Was the seller prompt, polite, and listing accurate?"
                className="w-full px-3 py-2 text-sm bg-white border border-lu-border-strong rounded-[2px] focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt focus:outline-none text-lu-ink"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-lu-border">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-lu-ink bg-white border border-lu-border-strong hover:bg-lu-bg rounded-[2px] transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-white bg-lu-cobalt hover:bg-lu-navy border border-lu-navy disabled:opacity-50 rounded-[2px] transition-colors"
              >
                {isSubmitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

RatingModal.propTypes = {
  sellerId: PropTypes.string.isRequired,
  sellerEmail: PropTypes.string,
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onRatingSubmitted: PropTypes.func.isRequired,
};
