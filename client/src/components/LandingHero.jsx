import React from "react";
import PropTypes from "prop-types";

const EXCHANGE_ZONES = [
  {
    name: "Agora",
    note: "Central indoor gathering space between campus buildings",
  },
  {
    name: "Chancellor Paterson Library",
    note: "Main entrance lobby near circulation desk",
  },
  {
    name: "Student Union (LUSU)",
    note: "Study commons and main student centre hallway",
  },
  {
    name: "CJ Sanders Fieldhouse",
    note: "Main foyer during regular athletics hours",
  },
  {
    name: "University Centre",
    note: "Main concourse and bookstore corridor",
  },
];

export default function LandingHero({ onGetStarted }) {
  return (
    <div>
      {/* Full-width Lakehead Institutional Hero Banner */}
      <section className="bg-lu-navy text-white relative overflow-hidden border-b-4 border-lu-gold">
        {/* Subtle institutional geometric wave/grid backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              "linear-gradient(135deg, #00427a 0%, #063156 55%, #002747 100%)",
          }}
        />
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 320"
          preserveAspectRatio="none"
          className="absolute bottom-0 left-0 w-full h-24 opacity-10 pointer-events-none"
        >
          <path
            fill="#ffffff"
            d="M0,192L80,181.3C160,171,320,149,480,160C640,171,800,213,960,213.3C1120,213,1280,171,1360,149.3L1440,128L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
          />
        </svg>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-lu-gold mb-3">
                Lakehead Student Marketplace
              </p>
              <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
                Buy and sell course textbooks campus-wide.
              </h1>
              <span className="lu-gold-rule-lg mt-5 mb-5" />
              <p
                className="text-base sm:text-lg text-white/90 max-w-2xl leading-relaxed"
                style={{ fontFamily: "var(--font-serif)" }}
              >
                Skip expensive bookstore markups. Connect directly with verified
                Lakehead students to trade course materials safely on campus.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="inline-flex items-center gap-2.5 px-6 py-3 bg-lu-gold hover:bg-lu-gold-dark text-[#111111] font-semibold text-base rounded-[4px] border border-lu-gold-dark shadow-md transition-colors"
                >
                  <span>Get Started</span>
                  <span aria-hidden="true">&rarr;</span>
                </button>
              </div>
            </div>

            {/* Institutional Quick Facts Box */}
            <aside className="lg:col-span-4 bg-white/10 border border-white/20 p-6 rounded-[4px]">
              <h2 className="text-xs font-bold uppercase tracking-wider text-lu-gold mb-4">
                Campus Exchange Overview
              </h2>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between gap-4 pb-3 border-b border-white/15">
                  <dt className="text-white/75">Eligibility</dt>
                  <dd className="font-semibold text-white text-right">
                    @lakeheadu.ca Students
                  </dd>
                </div>
                <div className="flex justify-between gap-4 pb-3 border-b border-white/15">
                  <dt className="text-white/75">Platform Fees</dt>
                  <dd className="font-semibold text-white text-right">
                    None (0% Commission)
                  </dd>
                </div>
                <div className="flex justify-between gap-4">
                  <dt className="text-white/75">Search Options</dt>
                  <dd className="font-semibold text-white text-right">
                    Course Code, ISBN &amp; Dept
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </section>

      {/* Lakehead /students-Style Resource Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-lu-cobalt">
            Built for the Lakehead Campus Community
          </h2>
          <span className="lu-gold-rule mt-2.5" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Card 1: Cobalt Header Bar */}
          <div className="bg-white border border-lu-border flex flex-col">
            <div className="bg-lu-cobalt text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-base font-semibold">Verified Students</h3>
              <svg
                className="w-5 h-5 text-white/90 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 3L2 8l10 5 10-5-10-5z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 10.5V16c0 1.7 2.7 3 6 3s6-1.3 6-3v-5.5"
                />
              </svg>
            </div>
            <div className="p-5 flex-1">
              <p className="text-sm text-lu-ink leading-relaxed">
                Exclusive to student accounts to ensure secure on-campus
                transactions. Every registered seller and buyer confirms an
                official Lakehead email address.
              </p>
            </div>
          </div>

          {/* Card 2: Crimson Header Bar */}
          <div className="bg-white border border-lu-border flex flex-col">
            <div className="bg-lu-crimson text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-base font-semibold">Safe Meetup Zones</h3>
              <svg
                className="w-5 h-5 text-white/90 shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 21s7-6.2 7-11.5a7 7 0 10-14 0C5 14.8 12 21 12 21z"
                />
                <circle cx="12" cy="9.5" r="2.5" />
              </svg>
            </div>
            <div className="p-5 flex-1">
              <p className="text-sm text-lu-ink leading-relaxed">
                Designated exchange spots like Agora and the Library for safe
                trades. Meet in public, well-lit campus buildings between
                classes.
              </p>
            </div>
          </div>

          {/* Card 3: Deep Navy Header Bar with Gold Icon */}
          <div className="bg-white border border-lu-border flex flex-col">
            <div className="bg-lu-navy text-white px-5 py-3.5 flex items-center justify-between">
              <h3 className="text-base font-semibold">Zero Commissions</h3>
              <svg
                className="w-5 h-5 text-lu-gold shrink-0"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6.5A2.5 2.5 0 016.5 4H20v16H6.5A2.5 2.5 0 014 17.5v-11z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 17.5A2.5 2.5 0 016.5 15H20"
                />
              </svg>
            </div>
            <div className="p-5 flex-1">
              <p className="text-sm text-lu-ink leading-relaxed">
                Keep 100% of your listed sales price without middleman fees.
                Arrange payment and handoff directly with fellow Lakehead
                students.
              </p>
            </div>
          </div>
        </div>

        {/* Designated Campus Meetup Directory */}
        <div className="mt-10 bg-white border border-lu-border border-t-4 border-t-lu-cobalt p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-lu-border">
            <div>
              <h2 className="text-lg font-bold text-lu-cobalt">
                Designated On-Campus Exchange Locations
              </h2>
              <p className="text-sm text-lu-muted mt-1">
                Sellers select one of the recognized Lakehead meetup areas when
                creating a textbook listing.
              </p>
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-lu-navy bg-lu-ice px-3 py-1 rounded-[2px] self-start sm:self-auto">
              Thunder Bay Campus
            </span>
          </div>

          <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {EXCHANGE_ZONES.map((zone) => (
              <li
                key={zone.name}
                className="p-3.5 bg-lu-bg border border-lu-border rounded-[2px]"
              >
                <p className="text-sm font-bold text-lu-cobalt">{zone.name}</p>
                <p className="text-xs text-lu-muted mt-1 leading-relaxed">
                  {zone.note}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}

LandingHero.propTypes = {
  onGetStarted: PropTypes.func.isRequired,
};
