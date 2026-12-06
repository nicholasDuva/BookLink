import React, { useCallback, useEffect, useState } from "react";
import PropTypes from "prop-types";
import SellerContact from "./SellerContact";
import SellerRatingSummary from "./SellerRatingSummary";
import RatingModal from "./RatingModal";
import ReportModal from "./ReportModal";

const PAGE_SIZE = 20;

const CONDITION_OPTIONS = ["New", "Like New", "Good", "Fair", "Poor"];

const CONDITION_STYLES = {
  New: "bg-emerald-50 text-emerald-900 border-emerald-300",
  "Like New": "bg-green-50 text-green-900 border-green-300",
  Good: "bg-lu-ice-soft text-lu-cobalt border-lu-cobalt/30",
  Fair: "bg-lu-gold-soft text-[#7a5a00] border-lu-gold-dark/50",
  Poor: "bg-red-50 text-lu-crimson border-red-300",
};

const priceFormatter = new Intl.NumberFormat("en-CA", {
  style: "currency",
  currency: "CAD",
});

export function formatPrice(price) {
  const value = Number(price);
  if (Number.isNaN(value)) return "";
  return value === 0 ? "Free" : priceFormatter.format(value);
}

function formatDate(isoString) {
  if (!isoString) return "";
  return new Date(isoString).toLocaleDateString("en-CA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function ConditionBadge({ condition }) {
  return (
    <span
      className={`inline-block px-2 py-0.5 border rounded-[2px] text-[11px] font-semibold uppercase tracking-wide ${
        CONDITION_STYLES[condition] ||
        "bg-lu-bg text-lu-muted border-lu-border-strong"
      }`}
    >
      {condition}
    </span>
  );
}

ConditionBadge.propTypes = {
  condition: PropTypes.string.isRequired,
};

function BookPhoto({ src, alt, className }) {
  if (!src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#f0f3f6] text-lu-muted text-xs font-semibold uppercase tracking-wider border-b border-lu-border ${className}`}
      >
        <svg
          className="w-7 h-7 mb-1.5 text-lu-cobalt/35"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 5.5A2.5 2.5 0 016.5 3H20v17H6.5A2.5 2.5 0 014 17.5v-12z"
          />
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M4 17.5A2.5 2.5 0 016.5 15H20"
          />
        </svg>
        No photo
      </div>
    );
  }
  return <img src={src} alt={alt} className={`object-cover ${className}`} />;
}

BookPhoto.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string.isRequired,
  className: PropTypes.string,
};

function ListingCard({ listing, onSelect, isFavourited, onToggleFavourite }) {
  return (
    <li className="relative">
      <button
        type="button"
        onClick={() => onSelect(listing)}
        className="flex flex-col w-full h-full text-left bg-white rounded-[2px] border border-lu-border overflow-hidden hover:border-lu-cobalt hover:shadow-md focus:outline-none focus:ring-2 focus:ring-lu-cobalt transition"
      >
        <BookPhoto
          src={listing.photos?.[0]}
          alt={listing.title}
          className="w-full h-40"
        />
        <div className="p-4 flex-1 flex flex-col justify-between gap-3 w-full">
          <div className="space-y-1.5">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-bold text-sm text-lu-cobalt leading-snug">
                {listing.title}
              </h3>
              <span className="font-bold text-sm text-lu-navy whitespace-nowrap bg-lu-ice-soft px-2 py-0.5 rounded-[2px] border border-lu-cobalt/15">
                {formatPrice(listing.price)}
              </span>
            </div>
            <p className="text-xs font-semibold text-lu-muted">
              {listing.course_code}
              {listing.edition ? ` · ${listing.edition}` : ""}
            </p>
          </div>
          <div className="pt-2.5 border-t border-lu-border flex items-center justify-between gap-2">
            <ConditionBadge condition={listing.condition} />
            <span className="text-xs text-lu-muted truncate">
              {listing.meetup_zone}
            </span>
          </div>
        </div>
      </button>

      {onToggleFavourite && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleFavourite(listing);
          }}
          aria-label={
            isFavourited ? "Remove from favourites" : "Add to favourites"
          }
          aria-pressed={isFavourited}
          className={`absolute top-2 right-2 w-8 h-8 rounded-[2px] flex items-center justify-center border transition ${
            isFavourited
              ? "bg-red-50 border-lu-crimson text-lu-crimson hover:bg-red-100"
              : "bg-white/95 border-lu-border-strong text-lu-muted hover:text-lu-crimson hover:border-lu-crimson"
          }`}
        >
          {isFavourited ? "♥" : "♡"}
        </button>
      )}
    </li>
  );
}

ListingCard.propTypes = {
  listing: PropTypes.object.isRequired,
  onSelect: PropTypes.func.isRequired,
  isFavourited: PropTypes.bool,
  onToggleFavourite: PropTypes.func,
};

function ListingDetail({
  listing,
  user,
  onOpenAuth,
  onBack,
  isFavourited,
  onToggleFavourite,
}) {
  const [activePhoto, setActivePhoto] = useState(0);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [ratingRefreshKey, setRatingRefreshKey] = useState(0);
  const [reportModalOpen, setReportModalOpen] = useState(false);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <button
          type="button"
          onClick={onBack}
          className="text-sm font-semibold text-lu-cobalt hover:text-lu-navy hover:underline"
        >
          ← Back to listings
        </button>

        <div className="flex items-center gap-3">
          {/* US-11: Report Listing Button */}
          {user && user.id !== listing.seller_id && (
            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              className="px-3 py-1.5 text-xs font-semibold text-lu-crimson bg-white border border-red-300 rounded-[2px] hover:bg-red-50 transition-colors"
            >
              Report Listing
            </button>
          )}

          {onToggleFavourite && (
            <button
              type="button"
              onClick={() => onToggleFavourite(listing)}
              aria-label={
                isFavourited ? "Remove from favourites" : "Add to favourites"
              }
              aria-pressed={isFavourited}
              className={`px-3 py-1.5 rounded-[2px] text-xs font-semibold border transition flex items-center gap-1.5 ${
                isFavourited
                  ? "bg-red-50 border-lu-crimson text-lu-crimson hover:bg-red-100"
                  : "bg-white border-lu-border-strong text-lu-ink hover:border-lu-cobalt hover:text-lu-cobalt"
              }`}
            >
              <span>{isFavourited ? "♥" : "♡"}</span>
              <span>{isFavourited ? "Saved in Favourites" : "Favourite"}</span>
            </button>
          )}
        </div>
      </div>

      <article className="bg-white rounded-[2px] border border-lu-border border-t-4 border-t-lu-cobalt overflow-hidden">
        <BookPhoto
          src={listing.photos?.[activePhoto]}
          alt={listing.title}
          className="w-full h-72"
        />

        {listing.photos && listing.photos.length > 1 && (
          <div className="flex gap-2 p-3 bg-lu-bg border-b border-lu-border overflow-x-auto">
            {listing.photos.map((url, index) => (
              <button
                key={url}
                type="button"
                onClick={() => setActivePhoto(index)}
                aria-label={`Show photo ${index + 1}`}
                className={`shrink-0 rounded-[2px] border-2 ${
                  index === activePhoto
                    ? "border-lu-cobalt"
                    : "border-transparent"
                }`}
              >
                <img src={url} alt="" className="w-16 h-16 object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-lu-border">
            <div>
              <h2 className="text-2xl font-bold text-lu-cobalt">
                {listing.title}
              </h2>
              <span className="lu-gold-rule mt-2" />
            </div>
            <span className="text-2xl font-bold text-lu-navy bg-lu-ice-soft px-3.5 py-1.5 border border-lu-cobalt/20 rounded-[2px]">
              {formatPrice(listing.price)}
            </span>
          </div>

          <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
            <div className="p-3 bg-lu-bg border border-lu-border rounded-[2px]">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-lu-muted">
                Course code
              </dt>
              <dd className="font-semibold text-lu-ink mt-0.5">
                {listing.course_code}
              </dd>
            </div>
            <div className="p-3 bg-lu-bg border border-lu-border rounded-[2px]">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-lu-muted">
                Condition
              </dt>
              <dd className="mt-1">
                <ConditionBadge condition={listing.condition} />
              </dd>
            </div>
            {listing.edition && (
              <div className="p-3 bg-lu-bg border border-lu-border rounded-[2px]">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-lu-muted">
                  Edition
                </dt>
                <dd className="font-semibold text-lu-ink mt-0.5">
                  {listing.edition}
                </dd>
              </div>
            )}
            {listing.isbn && (
              <div className="p-3 bg-lu-bg border border-lu-border rounded-[2px]">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-lu-muted">
                  ISBN
                </dt>
                <dd className="font-semibold text-lu-ink mt-0.5">
                  {listing.isbn}
                </dd>
              </div>
            )}
            {listing.category_name && (
              <div className="p-3 bg-lu-bg border border-lu-border rounded-[2px]">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-lu-muted">
                  Category
                </dt>
                <dd className="font-semibold text-lu-ink mt-0.5">
                  {listing.category_name}
                </dd>
              </div>
            )}

            {listing.department_name && (
              <div className="p-3 bg-lu-bg border border-lu-border rounded-[2px]">
                <dt className="text-[11px] font-bold uppercase tracking-wider text-lu-muted">
                  Department
                </dt>
                <dd className="font-semibold text-lu-ink mt-0.5">
                  {listing.department_name}
                </dd>
              </div>
            )}
            <div className="p-3 bg-lu-bg border border-lu-border rounded-[2px]">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-lu-muted">
                Meetup zone
              </dt>
              <dd className="font-semibold text-lu-ink mt-0.5">
                {listing.meetup_zone}
              </dd>
            </div>
            <div className="p-3 bg-lu-bg border border-lu-border rounded-[2px]">
              <dt className="text-[11px] font-bold uppercase tracking-wider text-lu-muted">
                Posted
              </dt>
              <dd className="font-semibold text-lu-ink mt-0.5">
                {formatDate(listing.created_at)}
              </dd>
            </div>
          </dl>

          {listing.description && (
            <div className="pt-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-lu-muted mb-1.5">
                Description
              </h3>
              <p className="text-sm text-lu-ink whitespace-pre-line leading-relaxed">
                {listing.description}
              </p>
            </div>
          )}

          {/* US-10: Seller Rating Summary & Review Action */}
          <div className="pt-5 border-t border-lu-border space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold uppercase tracking-wider text-lu-cobalt">
                Seller Reputation
              </h3>
              {user && user.id !== listing.seller_id && (
                <button
                  type="button"
                  onClick={() => setIsRatingModalOpen(true)}
                  className="text-xs text-lu-cobalt hover:text-lu-navy font-semibold underline"
                >
                  Rate this Seller
                </button>
              )}
            </div>
            <SellerRatingSummary
              key={ratingRefreshKey}
              sellerId={listing.seller_id}
              sellerName={listing.seller_name}
              user={user}
            />
          </div>

          <div className="pt-4 border-t border-lu-border">
            <SellerContact
              listingId={listing.id}
              user={user}
              onOpenAuth={onOpenAuth}
            />
          </div>
        </div>
      </article>

      {/* US-10: Rating Modal Popup */}
      {isRatingModalOpen && (
        <RatingModal
          sellerId={listing.seller_id}
          sellerEmail={listing.seller_email}
          isOpen={isRatingModalOpen}
          onClose={() => setIsRatingModalOpen(false)}
          onRatingSubmitted={() => setRatingRefreshKey((prev) => prev + 1)}
        />
      )}

      {/* US-11: Report Modal Popup */}
      <ReportModal
        isOpen={reportModalOpen}
        onClose={() => setReportModalOpen(false)}
        targetType="listing"
        targetId={listing.id}
        targetTitle={listing.title}
      />
    </div>
  );
}

ListingDetail.propTypes = {
  listing: PropTypes.object.isRequired,
  user: PropTypes.object,
  onOpenAuth: PropTypes.func,
  onBack: PropTypes.func.isRequired,
  isFavourited: PropTypes.bool,
  onToggleFavourite: PropTypes.func,
};

export default function ListingsView({
  user,
  favouritesOnly = false,
  onOpenAuth,
  onCreateListing,
}) {
  const [listings, setListings] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [sorting, setSorting] = useState("newest-desc");

  // US-03: Search input and debounced query
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // US-13: Managed category filter selection, options, and loading/error states.
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");

  // US-04: Department, condition, and course-code filters
  const [department, setDepartment] = useState("");
  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(true);
  const [departmentsError, setDepartmentsError] = useState("");
  const [condition, setCondition] = useState("");
  const [courseCodeInput, setCourseCodeInput] = useState("");
  const [debouncedCourseCode, setDebouncedCourseCode] = useState("");

  // US-05: Track favourited listing IDs for the current user
  const [favouriteIds, setFavouriteIds] = useState(() => new Set());

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const response = await fetch("/api/taxonomy/categories", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load categories.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid categories response.");
        }

        if (!controller.signal.aborted) {
          setCategories(data.filter((item) => item.is_active !== false));
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setCategoriesError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setCategoriesLoading(false);
        }
      }
    }

    void loadCategories();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDepartments() {
      try {
        const response = await fetch("/api/taxonomy/departments", {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load departments.");
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error("Invalid departments response.");
        }

        if (!controller.signal.aborted) {
          setDepartments(data.filter((item) => item.is_active !== false));
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setDepartmentsError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setDepartmentsLoading(false);
        }
      }
    }

    void loadDepartments();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedCourseCode(courseCodeInput.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [courseCodeInput]);

  const hasActiveFilters = Boolean(
    category ||
    department ||
    condition ||
    courseCodeInput ||
    searchInput ||
    sorting !== "newest-desc",
  );

  const handleClearFilters = () => {
    setCategory("");
    setDepartment("");
    setCondition("");
    setCourseCodeInput("");
    setDebouncedCourseCode("");
    setSearchInput("");
    setDebouncedSearch("");
    setSorting("newest-desc");
  };

  const fetchFavourites = useCallback(async (signal) => {
    const response = await fetch("/api/favourites", {
      credentials: "include",
      signal,
    });
    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "Failed to load favourites.");
    }
    return data;
  }, []);

  const fetchPage = useCallback(
    async (offset, signal) => {
      const [sortBy, sortOrder] = sorting.split("-");
      const params = new URLSearchParams({
        limit: String(PAGE_SIZE),
        offset: String(offset),
        sortBy,
        sortOrder,
      });

      if (debouncedSearch) {
        params.set("search", debouncedSearch);
      }
      if (category) {
        params.set("category", category);
      }
      if (department) {
        params.set("department", department);
      }
      if (condition) {
        params.set("condition", condition);
      }
      if (debouncedCourseCode) {
        params.set("courseCode", debouncedCourseCode);
      }

      const response = await fetch(`/api/listings?${params.toString()}`, {
        credentials: "include",
        signal,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to load listings.");
      }

      return data;
    },
    [
      sorting,
      debouncedSearch,
      category,
      department,
      condition,
      debouncedCourseCode,
    ],
  );

  const loadFirstPage = useCallback(
    async (signal) => {
      setLoading(true);
      setError("");
      try {
        if (favouritesOnly) {
          if (!user) {
            setListings([]);
            setTotal(0);
            return;
          }
          const favData = await fetchFavourites(signal);
          const allFavs = favData.listings || [];
          setFavouriteIds(new Set(allFavs.map((item) => item.id)));

          const filtered = allFavs.filter((item) => {
            if (debouncedSearch) {
              const q = debouncedSearch.toLowerCase();
              const normQ = q.replace(/[-\s]/g, "");
              const normCourse = (item.course_code || "")
                .toLowerCase()
                .replace(/[-\s]/g, "");
              const normIsbn = (item.isbn || "")
                .toLowerCase()
                .replace(/[-\s]/g, "");
              const matchesSearch =
                (item.title || "").toLowerCase().includes(q) ||
                (item.course_code || "").toLowerCase().includes(q) ||
                (normQ && normCourse.includes(normQ)) ||
                (normQ && normIsbn.includes(normQ));
              if (!matchesSearch) return false;
            }

            // US-13: Filter saved favourites by the selected category.
            if (category && String(item.category_id) !== category) {
              return false;
            }

            if (
              department &&
              (item.department_code || "").toUpperCase() !==
                department.toUpperCase()
            ) {
              return false;
            }

            if (condition && item.condition !== condition) {
              return false;
            }

            if (debouncedCourseCode) {
              const normFilter = debouncedCourseCode
                .toLowerCase()
                .replace(/[-\s]/g, "");
              const normItemCourse = (item.course_code || "")
                .toLowerCase()
                .replace(/[-\s]/g, "");
              if (!normItemCourse.includes(normFilter)) {
                return false;
              }
            }

            return true;
          });

          setListings(filtered);
          setTotal(filtered.length);
        } else {
          const data = await fetchPage(0, signal);
          setListings(data.listings);
          setTotal(data.total);

          if (user) {
            try {
              const favData = await fetchFavourites(signal);
              setFavouriteIds(
                new Set(
                  favData.favouriteIds ||
                    (favData.listings || []).map((item) => item.id),
                ),
              );
            } catch {
              // Ignore secondary favourites fetch errors on public browse
            }
          } else {
            setFavouriteIds(new Set());
          }
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Unable to connect to the server.");
        }
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [
      favouritesOnly,
      user,
      debouncedSearch,
      category,
      department,
      condition,
      debouncedCourseCode,
      fetchFavourites,
      fetchPage,
    ],
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadFirstPage(controller.signal);
    return () => controller.abort();
  }, [loadFirstPage]);

  async function handleLoadMore() {
    setLoadingMore(true);
    setError("");
    try {
      const data = await fetchPage(listings.length);
      setListings((prev) => {
        const seen = new Set(prev.map((l) => l.id));
        return [...prev, ...data.listings.filter((l) => !seen.has(l.id))];
      });
      setTotal(data.total);
    } catch (err) {
      setError(err.message || "Unable to connect to the server.");
    } finally {
      setLoadingMore(false);
    }
  }

  async function handleToggleFavourite(listing) {
    if (!user) {
      if (onOpenAuth) {
        onOpenAuth("login");
      }
      return;
    }

    const listingId = listing.id;
    const currentlyFavourited = favouriteIds.has(listingId);

    // Optimistic UI update
    setFavouriteIds((prev) => {
      const next = new Set(prev);
      if (currentlyFavourited) {
        next.delete(listingId);
      } else {
        next.add(listingId);
      }
      return next;
    });

    if (favouritesOnly && currentlyFavourited) {
      setListings((prev) => prev.filter((item) => item.id !== listingId));
      setTotal((prev) => Math.max(0, prev - 1));
    }

    try {
      const response = await fetch(`/api/favourites/${listingId}`, {
        method: currentlyFavourited ? "DELETE" : "POST",
        credentials: "include",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || "Failed to update favourites.");
      }
    } catch (err) {
      // Revert on failure
      setFavouriteIds((prev) => {
        const reverted = new Set(prev);
        if (currentlyFavourited) {
          reverted.add(listingId);
        } else {
          reverted.delete(listingId);
        }
        return reverted;
      });
      if (favouritesOnly && currentlyFavourited) {
        void loadFirstPage();
      }
      setError(err.message || "Unable to update favourites.");
    }
  }

  if (selected) {
    return (
      <ListingDetail
        listing={selected}
        user={user}
        onOpenAuth={onOpenAuth}
        onBack={() => setSelected(null)}
        isFavourited={favouriteIds.has(selected.id)}
        onToggleFavourite={handleToggleFavourite}
      />
    );
  }

  const controlClasses =
    "w-full px-3 py-2 text-sm bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-lu-ink";

  return (
    <section className="max-w-7xl mx-auto">
      {/* Institutional Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6 pb-4 border-b border-lu-border">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-lu-cobalt">
            {favouritesOnly ? "Saved Favourites" : "Current Listings"}
          </h2>
          <span className="lu-gold-rule mt-2" />
          {!loading && !error && (
            <p className="text-sm text-lu-muted mt-2">
              {total} {total === 1 ? "book" : "books"}{" "}
              {favouritesOnly ? "saved" : "for sale"}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!favouritesOnly && (
            <>
              <label
                htmlFor="listing-sort"
                className="text-xs font-bold uppercase tracking-wider text-lu-muted"
              >
                Sort by:
              </label>

              <select
                id="listing-sort"
                value={sorting}
                onChange={(event) => setSorting(event.target.value)}
                disabled={loading}
                className="px-3 py-1.5 text-sm bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-lu-ink"
              >
                <option value="newest-desc">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="condition-asc">Condition: Low to High</option>
                <option value="condition-desc">Condition: High to Low</option>
              </select>
            </>
          )}

          <button
            type="button"
            onClick={() => void loadFirstPage()}
            disabled={loading}
            className="px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider bg-white text-lu-cobalt border border-lu-cobalt rounded-[2px] hover:bg-lu-cobalt hover:text-white transition-colors disabled:opacity-50"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Institutional Search & Filter Panel */}
      <div className="bg-white border border-lu-border border-t-[3px] border-t-lu-cobalt p-4 sm:p-5 mb-6 space-y-3">
        {/* US-03 Search Bar */}
        <div className="flex items-center gap-2">
          <label htmlFor="listing-search" className="sr-only">
            Search textbooks by title, ISBN, or course code
          </label>
          <input
            id="listing-search"
            type="search"
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by title, course code (e.g. COMP-3013), or ISBN..."
            className="w-full px-3.5 py-2 text-sm bg-white border border-lu-border-strong rounded-[2px] focus:outline-none focus:ring-1 focus:ring-lu-cobalt focus:border-lu-cobalt text-lu-ink"
          />
          {searchInput && (
            <button
              type="button"
              onClick={() => {
                setSearchInput("");
                setDebouncedSearch("");
              }}
              className="px-3.5 py-2 text-xs font-bold uppercase tracking-wider text-lu-muted bg-lu-bg border border-lu-border-strong rounded-[2px] hover:bg-lu-border"
            >
              Clear
            </button>
          )}
        </div>

        {/* US-04/US-13: Combined filters using managed categories and departments */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div>
            <label htmlFor="listing-category" className="sr-only">
              Filter by category
            </label>
            <select
              id="listing-category"
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={categoriesLoading || Boolean(categoriesError)}
              className={controlClasses}
            >
              <option value="">All Categories</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} ({item.code})
                </option>
              ))}
            </select>

            {categoriesLoading && (
              <p className="mt-1 text-xs text-lu-muted">
                Loading categories...
              </p>
            )}

            {categoriesError && (
              <p role="alert" className="mt-1 text-xs text-lu-crimson">
                {categoriesError} Reload the page to retry.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="listing-department" className="sr-only">
              Filter by department
            </label>
            <select
              id="listing-department"
              aria-label="Filter by department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              disabled={departmentsLoading || Boolean(departmentsError)}
              className={controlClasses}
            >
              <option value="">All Departments</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.code}>
                  {dept.name} ({dept.code})
                </option>
              ))}
            </select>

            {departmentsLoading && (
              <p className="mt-1 text-xs text-lu-muted">
                Loading departments...
              </p>
            )}

            {departmentsError && (
              <p role="alert" className="mt-1 text-xs text-lu-crimson">
                {departmentsError} Reload the page to retry.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="listing-condition" className="sr-only">
              Filter by condition
            </label>
            <select
              id="listing-condition"
              aria-label="Filter by condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              className={controlClasses}
            >
              <option value="">All Conditions</option>
              {CONDITION_OPTIONS.map((cond) => (
                <option key={cond} value={cond}>
                  {cond}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="listing-course-code" className="sr-only">
              Filter by course code
            </label>
            <input
              id="listing-course-code"
              type="text"
              aria-label="Filter by course code"
              value={courseCodeInput}
              onChange={(e) => setCourseCodeInput(e.target.value)}
              placeholder="Course code (e.g. COMP 3013)"
              className={controlClasses}
            />
          </div>

          <button
            type="button"
            onClick={handleClearFilters}
            disabled={!hasActiveFilters}
            className="px-4 py-2 text-xs font-bold uppercase tracking-wider text-lu-ink bg-lu-bg border border-lu-border-strong rounded-[2px] hover:bg-lu-border transition-colors disabled:opacity-50"
          >
            Clear Filters
          </button>
        </div>
      </div>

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
          Loading listings...
        </p>
      )}

      {!loading && !error && listings.length === 0 && (
        <div className="text-center py-12 bg-white border border-lu-border-strong">
          <p className="text-sm text-lu-muted mb-4">
            {hasActiveFilters
              ? "No listings match your current search or filters."
              : favouritesOnly
                ? "You haven't saved any favourite textbooks yet."
                : "No textbooks are listed right now."}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              className="bg-lu-cobalt hover:bg-lu-navy text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 border border-lu-navy rounded-[2px] transition-colors"
            >
              Clear Filters
            </button>
          )}
          {!favouritesOnly && !hasActiveFilters && onCreateListing && (
            <button
              type="button"
              onClick={onCreateListing}
              className="bg-lu-gold hover:bg-lu-gold-dark text-[#111111] text-sm font-semibold px-5 py-2.5 border border-lu-gold-dark rounded-[4px] transition-colors"
            >
              Be the first to list one
            </button>
          )}
        </div>
      )}

      {!loading && listings.length > 0 && (
        <>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                onSelect={setSelected}
                isFavourited={favouriteIds.has(listing.id)}
                onToggleFavourite={handleToggleFavourite}
              />
            ))}
          </ul>

          {!favouritesOnly && listings.length < total && (
            <div className="flex justify-center mt-8">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="px-6 py-2.5 text-xs font-bold uppercase tracking-wider bg-lu-cobalt hover:bg-lu-navy text-white border border-lu-navy rounded-[2px] transition-colors disabled:opacity-50"
              >
                {loadingMore ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

ListingsView.propTypes = {
  user: PropTypes.object,
  favouritesOnly: PropTypes.bool,
  onOpenAuth: PropTypes.func,
  onCreateListing: PropTypes.func,
};
