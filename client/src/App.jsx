import { useState, useEffect } from "react";

import Navbar from "./components/Navbar";
import LandingHero from "./components/LandingHero";
import AuthModal from "./components/AuthModal";
import Register from "./components/Register";
import Login from "./components/Login";
import CreateListingForm from "./components/CreateListingForm";
import ListingsView from "./components/ListingsView";
import MyListingsView from "./components/MyListingsView";
import ModerationDashboard from "./components/ModerationDashboard";
import AdminTaxonomyDashboard from "./components/AdminTaxonomyDashboard";
import AdminAnalyticsDashboard from "./components/AdminAnalyticsDashboard";

// US-01: Banners for the result of clicking the email confirmation link,
// which redirects back here with ?verified=success|invalid|error
const VERIFY_NOTICES = {
  success: {
    ok: true,
    text: "Email confirmed! You can now log in.",
  },
  invalid: {
    ok: false,
    text: "This confirmation link is invalid or has expired. Log in to get a new one.",
  },
  error: {
    ok: false,
    text: "We couldn't confirm your email. Please try again.",
  },
};

const VIEW_BREADCRUMBS = {
  books: "Textbook Catalog",
  favourites: "Saved Favourites",
  "my-listings": "My Listings",
  "create-listing": "Post a Textbook",
  moderation: "Moderation Console",
  "admin-taxonomy": "Admin Control Center",
  "admin-analytics": "Platform Analytics",
};

const verifiedParam = new URLSearchParams(window.location.search).get(
  "verified",
);

export default function App() {
  // Navigation view: "home" | "books" | "favourites" | "my-listings" | "create-listing" | "moderation"
  const [currentView, setCurrentView] = useState("home");

  // Authenticated user object { id, email }
  const [user, setUser] = useState(null);

  // Session verification flag
  const [checkingSession, setCheckingSession] = useState(true);

  // Global application errors
  const [error, setError] = useState("");

  // Email confirmation result from the link in the student's inbox
  const [verifyNotice, setVerifyNotice] = useState(
    VERIFY_NOTICES[verifiedParam] || null,
  );

  // Controls auth modal visibility and current mode ("login" | "register")
  // Opens straight to login after a successful email confirmation
  const [authModal, setAuthModal] = useState({
    isOpen: verifiedParam === "success",
    mode: "login",
  });

  // Remove ?verified=... from the address bar so a refresh doesn't repeat it
  useEffect(() => {
    if (verifiedParam) {
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  // Verify existing backend session on initial load
  useEffect(() => {
    const controller = new AbortController();

    async function checkSession() {
      try {
        const response = await fetch("http://localhost:5001/api/auth/me", {
          credentials: "include",
          signal: controller.signal,
        });

        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
        } else if (response.status !== 401) {
          setError("Unable to verify your session.");
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          setError("Unable to connect to the server.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setCheckingSession(false);
        }
      }
    }

    void checkSession();

    return () => controller.abort();
  }, []);

  // Handle successful user login
  function handleLogin(loggedInUser) {
    setUser(loggedInUser);
    setAuthModal({ isOpen: false, mode: "login" });
    setError("");
    setVerifyNotice(null);
  }

  // Handle successful registration
  function handleRegisterSuccess() {
    // Switch modal mode to login or prompt user to log in
    setAuthModal({ isOpen: true, mode: "login" });
  }

  // Handle user logout
  async function handleLogout() {
    setError("");

    try {
      const response = await fetch("http://localhost:5001/api/auth/logout", {
        method: "POST",
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Logout failed. Please try again.");
      }

      setUser(null);
      setCurrentView("home");
    } catch (err) {
      setError(err.message);
    }
  }

  const isHome = currentView === "home";
  const breadcrumbLabel = VIEW_BREADCRUMBS[currentView];

  return (
    <div className="min-h-screen bg-lu-bg text-lu-ink flex flex-col">
      {/* Lakehead Two-Tier Institutional Header */}
      <Navbar
        user={user}
        currentView={currentView}
        setCurrentView={setCurrentView}
        onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
        onLogout={handleLogout}
      />

      {/* Subpage Breadcrumb Bar (matching lakeheadu.ca #breadcrumb) */}
      {!isHome && breadcrumbLabel && (
        <div className="bg-white border-b border-lu-border">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center gap-2 text-xs text-lu-muted">
            <button
              type="button"
              onClick={() => setCurrentView("home")}
              className="text-lu-cobalt hover:underline font-semibold"
            >
              BookLink
            </button>
            <span aria-hidden="true" className="text-lu-muted">
              &rsaquo;
            </span>
            <span className="text-lu-ink font-medium">{breadcrumbLabel}</span>
          </div>
        </div>
      )}

      {/* Main Content View Area */}
      <main className={isHome ? "flex-1" : "flex-1 py-8"}>
        {error && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4">
            <div
              role="alert"
              className="p-3 bg-red-50 border-l-4 border-lu-crimson text-lu-crimson text-sm"
            >
              {error}
            </div>
          </div>
        )}

        {verifyNotice && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-4 pt-4">
            <div
              className={`max-w-lg mx-auto p-3 border-l-4 text-sm ${
                verifyNotice.ok
                  ? "bg-emerald-50 border-lu-laurel text-emerald-900"
                  : "bg-red-50 border-lu-crimson text-lu-crimson"
              }`}
            >
              {verifyNotice.text}
            </div>
          </div>
        )}

        {checkingSession ? (
          <p className="text-center py-16 text-sm text-lu-muted">
            Checking session...
          </p>
        ) : (
          <>
            {/* Public Institutional Homepage */}
            {currentView === "home" && (
              <LandingHero
                onGetStarted={() =>
                  setAuthModal({
                    isOpen: true,
                    mode: user ? "home" : "register",
                  })
                }
              />
            )}

            {/* Interior Portal Views */}
            {!isHome && (
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Books & Favourites Views (US-03 & US-05) */}
                {(currentView === "books" || currentView === "favourites") && (
                  <ListingsView
                    user={user}
                    favouritesOnly={currentView === "favourites"}
                    onOpenAuth={(mode) => setAuthModal({ isOpen: true, mode })}
                    onCreateListing={() =>
                      user
                        ? setCurrentView("create-listing")
                        : setAuthModal({ isOpen: true, mode: "login" })
                    }
                  />
                )}

                {/* Seller Listing Management (US-07) */}
                {currentView === "my-listings" && user && (
                  <MyListingsView
                    onCreateListing={() => setCurrentView("create-listing")}
                  />
                )}

                {/* Authenticated Create Listing Form */}
                {currentView === "create-listing" && user && (
                  <div className="max-w-2xl mx-auto bg-white border border-lu-border border-t-4 border-t-lu-cobalt p-6 sm:p-8">
                    <CreateListingForm
                      sellerId={user.id}
                      onSuccess={(data) => {
                        alert(`Listing created successfully! ID: ${data.id}`);
                        setCurrentView("books");
                      }}
                    />
                  </div>
                )}

                {/* Admin / Moderator Console */}
                {currentView === "moderation" &&
                  user &&
                  (user.role === "admin" || user.role === "moderator") && (
                    <ModerationDashboard user={user} />
                  )}

                {currentView === "admin-taxonomy" &&
                  user &&
                  user.role === "admin" && (
                    <AdminTaxonomyDashboard currentUser={user} />
                  )}

                {currentView === "admin-analytics" &&
                  user &&
                  user.role === "admin" && (
                    <AdminAnalyticsDashboard currentUser={user} />
                  )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Lakehead Institutional Footer */}
      <footer className="mt-auto">
        <div className="bg-lu-cobalt text-white py-10 border-t-4 border-lu-gold">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <div
                className="text-2xl text-white leading-tight"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Lakehead{" "}
                <span className="font-sans text-xs font-semibold uppercase tracking-[0.2em] text-white/85 block">
                  University &bull; BookLink
                </span>
              </div>
              <span className="lu-gold-rule mt-3 mb-3" />
              <p className="text-sm text-white/85 leading-relaxed">
                A student-to-student used textbook exchange built for the
                Lakehead University campus community.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-lu-gold mb-3">
                Campus Meetup Locations
              </h3>
              <ul className="space-y-1.5 text-sm text-white/85">
                <li>Agora Circle &mdash; Thunder Bay Campus</li>
                <li>Chancellor Paterson Library</li>
                <li>Student Union (LUSU)</li>
                <li>University Centre &amp; CJ Sanders Fieldhouse</li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-lu-gold mb-3">
                Campuses
              </h3>
              <div className="bg-white text-lu-ink p-4 rounded-[4px] border border-lu-border-strong text-xs space-y-2">
                <div>
                  <p className="font-bold text-lu-cobalt">Thunder Bay Campus</p>
                  <p className="text-lu-muted">
                    955 Oliver Road, Thunder Bay, ON P7B 5E1
                  </p>
                </div>
                <div className="pt-2 border-t border-lu-border">
                  <p className="font-bold text-lu-cobalt">Orillia Campus</p>
                  <p className="text-lu-muted">
                    500 University Avenue, Orillia, ON L3V 0B9
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-lu-navy text-white/80 py-4 text-xs">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2">
            <p>
              Lakehead University Student Textbook Exchange &mdash; Verified{" "}
              <span className="text-white font-semibold">@lakeheadu.ca</span>{" "}
              Accounts Only
            </p>
            <p className="text-white/65">
              BookLink &bull; Thunder Bay &amp; Orillia
            </p>
          </div>
        </div>
      </footer>

      {/* Auth Modal Overlay */}
      <AuthModal
        isOpen={authModal.isOpen}
        mode={authModal.mode}
        setMode={(mode) => setAuthModal((prev) => ({ ...prev, mode }))}
        onClose={() => setAuthModal({ ...authModal, isOpen: false })}
      >
        {authModal.mode === "login" ? (
          <Login onLogin={handleLogin} />
        ) : (
          <Register onSuccess={handleRegisterSuccess} />
        )}
      </AuthModal>
    </div>
  );
}
