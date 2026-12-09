import React from "react";
import { Link } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import { Mail, Phone, ArrowUpRight } from "lucide-react";

const COMPANY_LINKS = [
  { label: "About Bejite", to: "/about" },
  { label: "How to Use Bejite", hashTo: "/about#how-to-use-bejite" },
  { label: "Leadership & Teams", to: "/teams" },
];

const TRUST_LINKS = [
  { label: "Privacy Policy", to: "/privacy-policy" },
  { label: "Security Advice", to: "/security-advice" },
  { label: "Contact Us", to: "/contact" },
];

export default function PublicPageFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-[#1A3E32]/12 bg-[#1A3E32] text-white">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/12">
          {/* Brand column */}
          <div className="md:col-span-5 space-y-4">
            <Link to="/" className="inline-flex items-center gap-3">
              <div className="rounded-xl bg-white px-3 py-1.5 shadow-xs">
                <img
                  src="/assets/images/logo.png"
                  alt="Bejite"
                  className="h-7 w-auto object-contain"
                />
              </div>
            </Link>
            <p className="text-sm text-emerald-50/80 leading-relaxed max-w-sm">
              Connecting employers and jobseekers globally through direct
              conversations, smart discovery, and trusted professional profiles.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/signup"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#16730F] hover:bg-[#1e8a15] px-4 py-2 text-xs font-semibold text-white transition-colors"
              >
                <span>Create Free Account</span>
                <ArrowUpRight className="w-3.5 h-3.5 text-[#FFB547]" />
              </Link>
              <Link
                to="/"
                className="inline-flex items-center rounded-full border border-white/25 hover:bg-white/10 px-4 py-2 text-xs font-semibold text-white transition-colors"
              >
                Sign in
              </Link>
            </div>
          </div>

          {/* Company links */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFB547]">
              Company
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-50/80">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  {item.hashTo ? (
                    <HashLink
                      smooth
                      to={item.hashTo}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </HashLink>
                  ) : (
                    <Link
                      to={item.to}
                      className="hover:text-white transition-colors"
                    >
                      {item.label}
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </div>

          {/* Legal & Trust */}
          <div className="md:col-span-2 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFB547]">
              Trust &amp; Legal
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-50/80">
              {TRUST_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    to={item.to}
                    className="hover:text-white transition-colors"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Support Contact */}
          <div className="md:col-span-3 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#FFB547]">
              Support &amp; Enquiries
            </h3>
            <div className="space-y-2.5 text-sm text-emerald-50/85">
              <a
                href="mailto:complaint@bejite.com"
                className="flex items-center gap-2.5 hover:text-white transition-colors break-all"
              >
                <Mail className="w-4 h-4 text-[#FFB547] shrink-0" />
                <span>complaint@bejite.com</span>
              </a>
              <a
                href="tel:+2348068735953"
                className="flex items-center gap-2.5 hover:text-white transition-colors"
              >
                <Phone className="w-4 h-4 text-[#FFB547] shrink-0" />
                <span>+234 806 873 5953</span>
              </a>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-emerald-100/65">
          <p>
            © {year} SolPro Innovative Technologies Limited. All rights
            reserved.
          </p>
          <p>Operated on www.bejite.com</p>
        </div>
      </div>
    </footer>
  );
}
