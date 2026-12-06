import React from "react";
import PropTypes from "prop-types";

export default function AuthModal({
  isOpen,
  mode,
  onClose,
  setMode,
  children,
}) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="relative w-full max-w-md bg-white border border-lu-border-strong border-t-4 border-t-lu-cobalt rounded-[4px] shadow-xl overflow-hidden">
        {/* Institutional Modal Top Bar */}
        <div className="bg-lu-navy text-white px-6 py-3.5 flex items-center justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-lu-gold">
              Lakehead University &bull; BookLink
            </p>
            <p className="text-sm font-semibold text-white">
              Student Account Portal
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="text-white/80 hover:text-white text-lg font-bold px-2 py-0.5 transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Tab Switcher inside Modal */}
        <div className="flex border-b border-lu-border bg-lu-bg">
          <button
            type="button"
            onClick={() => setMode("login")}
            className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-[3px] transition-colors ${
              mode === "login"
                ? "bg-white border-lu-cobalt text-lu-cobalt"
                : "border-transparent text-lu-muted hover:text-lu-ink"
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setMode("register")}
            className={`flex-1 py-3 text-center text-xs font-bold uppercase tracking-wider border-b-[3px] transition-colors ${
              mode === "register"
                ? "bg-white border-lu-cobalt text-lu-cobalt"
                : "border-transparent text-lu-muted hover:text-lu-ink"
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Render Register or Login view */}
        <div className="p-6 sm:p-7">{children}</div>
      </div>
    </div>
  );
}

AuthModal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  mode: PropTypes.string.isRequired,
  onClose: PropTypes.func.isRequired,
  setMode: PropTypes.func.isRequired,
  children: PropTypes.node,
};
