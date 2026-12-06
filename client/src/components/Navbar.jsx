import React from "react";
import PropTypes from "prop-types";

function LakeheadCrest({ className = "w-8 h-9" }) {
  return (
    <svg
      viewBox="0 0 40 46"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Shield outline */}
      <path
        d="M2 3.5H38V21.5C38 33.2 29.8 40.5 20 44C10.2 40.5 2 33.2 2 21.5V3.5Z"
        fill="#00427A"
        stroke="#FFFFFF"
        strokeWidth="1.75"
      />
      {/* Upper crimson chief */}
      <path d="M3 4.5H37V20H3V4.5Z" fill="#C61D23" />
      {/* Rising sun rays (gold) */}
      <path
        d="M12 18C12 13.6 15.6 10 20 10C24.4 10 28 13.6 28 18H12Z"
        fill="#FFC30F"
      />
      <path
        d="M20 6V8.5M11.5 9.5L13.3 11.3M28.5 9.5L26.7 11.3M8 15H10.5M29.5 15H32"
        stroke="#FFC30F"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      {/* Open book across chief */}
      <path
        d="M9.5 15.5C13 14.5 16.5 15 20 17C23.5 15 27 14.5 30.5 15.5V20.5C27 19.5 23.5 20 20 21.8C16.5 20 13 19.5 9.5 20.5V15.5Z"
        fill="#FFFFFF"
        stroke="#063156"
        strokeWidth="0.9"
      />
      <path d="M20 17V21.8" stroke="#063156" strokeWidth="0.9" />
      {/* Lake waves (white on cobalt) */}
      <path
        d="M4.5 26.5C8 24.5 11.5 24.5 15 26.5C18.5 28.5 21.5 28.5 25 26.5C28.5 24.5 32 24.5 35.5 26.5"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M7 33C10.2 31.2 13.3 31.2 16.5 33C19.5 34.8 20.5 34.8 23.5 33C26.7 31.2 29.8 31.2 33 33"
        stroke="#FFFFFF"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <path
        d="M12.5 38.8C15 37.6 17.5 37.6 20 38.8C22.5 37.6 25 37.6 27.5 38.8"
        stroke="#FFFFFF"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
    </svg>
  );
}

LakeheadCrest.propTypes = {
  className: PropTypes.string,
};

export default function Navbar({
  user,
  onOpenAuth,
  onLogout,
  currentView,
  setCurrentView,
}) {
  const navLinkClass = (isActive, isModeration = false) =>
    `relative py-5 text-sm font-semibold transition-colors whitespace-nowrap border-b-[3px] ${
      isActive
        ? "border-lu-gold text-white"
        : isModeration
          ? "border-transparent text-lu-gold/90 hover:text-lu-gold hover:border-lu-gold/50"
          : "border-transparent text-white/90 hover:text-white hover:border-white/50"
    }`;

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Lakehead Top Utility Bar */}
      <div className="bg-lu-cobalt text-white border-b border-white/15">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-4 text-[11px] font-semibold tracking-wider uppercase">
          <div className="flex items-center gap-2 text-white/90">
            <span>Thunder Bay</span>
            <span aria-hidden="true" className="text-lu-gold">
              &bull;
            </span>
            <span>Orillia</span>
            <span aria-hidden="true" className="text-lu-gold hidden sm:inline">
              &bull;
            </span>
            <span className="hidden sm:inline">Student Services</span>
          </div>

          {/* Dynamic Auth Section */}
          <div className="flex items-center gap-3 normal-case tracking-normal text-xs">
            {user ? (
              <>
                <span className="text-white/90 font-normal">
                  Hi,{" "}
                  <strong className="font-semibold text-white">
                    {user.first_name ||
                      (user.email ? user.email.split("@")[0] : "")}
                  </strong>
                </span>
                <button
                  type="button"
                  onClick={onLogout}
                  className="px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white border border-white/80 hover:bg-white hover:text-lu-cobalt rounded-none transition-colors"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth("login")}
                  className="text-[11px] font-semibold uppercase tracking-wider text-white/95 hover:text-lu-gold px-2 py-0.5 transition-colors"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth("register")}
                  className="px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white border border-white hover:bg-white hover:text-lu-cobalt rounded-none transition-colors"
                >
                  Register
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main Lakehead Deep Navy Navigation Bar */}
      <div className="bg-lu-navy text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[64px] flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
          {/* Lakehead Institutional Wordmark | BookLink Lockup */}
          <div
            onClick={() => setCurrentView("home")}
            className="flex items-center gap-3 py-2 cursor-pointer select-none"
          >
            <LakeheadCrest className="w-8 h-9 shrink-0" />
            <div className="flex items-center gap-3">
              <div className="leading-none">
                <div
                  className="text-[22px] text-white tracking-tight"
                  style={{ fontFamily: "var(--font-serif)" }}
                >
                  Lakehead
                </div>
                <div className="text-[9px] font-semibold uppercase tracking-[0.28em] text-white/85 mt-0.5">
                  University
                </div>
              </div>
              <span aria-hidden="true" className="h-7 w-px bg-white/35" />
              <div className="flex flex-col leading-tight">
                <span className="text-base font-bold text-white tracking-tight">
                  BookLink
                </span>
                <span className="hidden sm:block text-[10px] text-lu-gold font-semibold uppercase tracking-wider">
                  Textbook Exchange
                </span>
              </div>
            </div>
          </div>

          {/* Primary Navigation Links */}
          <nav
            aria-label="Primary"
            className="flex items-center gap-5 sm:gap-6 overflow-x-auto"
          >
            <button
              type="button"
              onClick={() => setCurrentView("home")}
              className={navLinkClass(currentView === "home")}
            >
              Home
            </button>
            <button
              type="button"
              onClick={() => setCurrentView("books")}
              className={navLinkClass(currentView === "books")}
            >
              Books
            </button>

            {/* Show Favourites option if logged in (US-05) */}
            {user && (
              <button
                type="button"
                onClick={() => setCurrentView("favourites")}
                className={navLinkClass(currentView === "favourites")}
              >
                Favourites
              </button>
            )}

            {/* Show My Listings option if logged in (US-07) */}
            {user && (
              <button
                type="button"
                onClick={() => setCurrentView("my-listings")}
                className={navLinkClass(currentView === "my-listings")}
              >
                My Listings
              </button>
            )}

            {/* Show Create Listing option if logged in */}
            {user && (
              <button
                type="button"
                onClick={() => setCurrentView("create-listing")}
                className={navLinkClass(currentView === "create-listing")}
              >
                + Sell Book
              </button>
            )}

            {/* Show Moderation Console button for Admin or Moderator roles */}
            {user && (user.role === "admin" || user.role === "moderator") && (
              <button
                type="button"
                onClick={() => setCurrentView("moderation")}
                className={navLinkClass(currentView === "moderation", true)}
              >
                Moderation
              </button>
            )}

            {/* US-13: Admin & Taxonomy Management Navigation Link */}
            {user && user.role === "admin" && (
              <button
                type="button"
                onClick={() => setCurrentView("admin-taxonomy")}
                className={navLinkClass(currentView === "admin-taxonomy")}
              >
                Admin Console
              </button>
            )}

            {/* US-14: Admin Analytics Navigation Link */}
            {user && user.role === "admin" && (
              <button
                type="button"
                onClick={() => setCurrentView("admin-analytics")}
                className={navLinkClass(currentView === "admin-analytics")}
              >
                Analytics
              </button>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}

Navbar.propTypes = {
  user: PropTypes.shape({
    id: PropTypes.string,
    email: PropTypes.string,
    role: PropTypes.string,
    first_name: PropTypes.string,
  }),
  onOpenAuth: PropTypes.func.isRequired,
  onLogout: PropTypes.func.isRequired,
  currentView: PropTypes.string.isRequired,
  setCurrentView: PropTypes.func.isRequired,
};
