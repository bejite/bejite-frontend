import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";

const NAV_LINKS = [
  { label: "About", to: "/about" },
  { label: "Teams", to: "/teams" },
  // { label: "Help", to: "/help" },
  { label: "Security", to: "/security-advice" },
  { label: "Privacy", to: "/privacy-policy" },
  // { label: "Contact", to: "/contact" },
];

function formatSectionLabel(text) {
  if (!text || typeof text !== "string") return "";
  return text
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function AboutPageHeader({ headerText }) {
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const currentPath = (location?.pathname || "").toLowerCase();
  const formattedTitle = formatSectionLabel(headerText);

  const isRouteActive = (to) => currentPath === to.toLowerCase();

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-[#1A3E32]/10 shadow-[0_1px_12px_rgba(26,62,50,0.04)]">
      {/* Subtle Brand Accent Line */}
      <div
        aria-hidden="true"
        className="h-[3px] w-full bg-gradient-to-r from-[#16730F] via-[#6B8E23] to-[#FFB547]"
      />

      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 h-16 sm:h-[72px] flex items-center justify-between gap-4">
        {/* Left: Brand Logo + Section Divider (Microsoft / Meta corporate style) */}
        <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
          <Link
            to="/"
            aria-label="Bejite Home"
            className="flex items-center shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16730F] rounded-md"
          >
            <img
              src="/assets/images/logo.png"
              alt="Bejite"
              className="h-9 sm:h-10 w-auto object-contain"
            />
          </Link>

          {formattedTitle && (
            <>
              <span
                aria-hidden="true"
                className="h-6 w-px bg-[#1A3E32]/15 shrink-0"
              />
              <span className="text-sm sm:text-[15px] font-semibold tracking-tight text-[#1A3E32] truncate">
                {formattedTitle}
              </span>
            </>
          )}
        </div>

        {/* Center: Clean Corporate Navigation */}
        <nav
          aria-label="Bejite company pages"
          className="hidden lg:flex items-center gap-1"
        >
          {NAV_LINKS.map((item) => {
            const active = isRouteActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={active ? "page" : undefined}
                className={`relative px-3.5 py-2 text-[13px] font-medium transition-colors rounded-lg ${
                  active
                    ? "text-[#16730F] font-semibold"
                    : "text-[#4A635A] hover:text-[#1A3E32] hover:bg-[#F6F8F6]"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-3.5 right-3.5 -bottom-[17px] sm:-bottom-[21px] h-[2.5px] rounded-full bg-[#16730F]"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Right: Sign In / Get Started CTAs + Mobile Menu Button */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <Link
            to="/"
            className="hidden sm:inline-flex items-center px-3.5 py-2 text-xs sm:text-[13px] font-semibold text-[#1A3E32] hover:text-[#16730F] transition-colors rounded-full"
          >
            Sign in
          </Link>

          <Link
            to="/signup"
            className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#16730F] px-4 py-2 text-xs sm:text-[13px] font-semibold text-white hover:bg-[#1A3E32] transition-colors shadow-xs"
          >
            <span>Get Started</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-[#FFB547]" />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#1A3E32]/15 text-[#1A3E32] hover:border-[#16730F]/40 hover:text-[#16730F] hover:bg-[#F6F8F6] transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#1A3E32]/10 bg-white px-5 py-4 space-y-1 shadow-lg">
          {NAV_LINKS.map((item) => {
            const active = isRouteActive(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`block px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  active
                    ? "bg-[#EAF4E9] text-[#16730F] font-semibold"
                    : "text-[#1A3E32] hover:bg-[#F6F8F6]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <div className="pt-3 mt-3 border-t border-[#1A3E32]/10 flex items-center gap-2.5 sm:hidden">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 text-center rounded-full border border-[#1A3E32]/20 py-2.5 text-xs font-semibold text-[#1A3E32] hover:border-[#16730F] hover:text-[#16730F] transition-colors"
            >
              Sign in
            </Link>
            <Link
              to="/signup"
              onClick={() => setMobileMenuOpen(false)}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-full bg-[#16730F] py-2.5 text-xs font-semibold text-white hover:bg-[#1A3E32] transition-colors"
            >
              <span>Get Started</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#FFB547]" />
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}