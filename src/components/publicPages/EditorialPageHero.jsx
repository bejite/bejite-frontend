import React from "react";
import { Link } from "react-router-dom";
import { HashLink } from "react-router-hash-link";
import { ArrowRight } from "lucide-react";

/**
 * Shared editorial hero band for Bejite public informational & legal pages
 * (About, Privacy Policy, Security Advice), aligned with TeamSectionHeader
 * and AboutPageHeader brand tokens (#16730F, #1A3E32, #FFB547, #F6F8F6).
 */
export default function EditorialPageHero({
  eyebrow,
  eyebrowIcon: EyebrowIcon = null,
  titlePrefix,
  titleHighlight,
  subtitle,
  metaItems = [],
  actions = [],
  children = null,
  align = "center",
}) {
  const isLeft = align === "left";

  return (
    <section className="relative w-full overflow-hidden bg-[#F6F8F6] border-b border-[#1A3E32]/10">
      {/* Subtle decorative radial wash matching Bejite brand greens */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 h-72 w-72 rounded-full bg-[#16730F]/[0.06] blur-3xl"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 left-0 h-64 w-64 rounded-full bg-[#FFB547]/[0.10] blur-3xl"
      />

      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-11 sm:pt-14 pb-10 sm:pb-12">
        <div className={isLeft ? "max-w-3xl" : "max-w-3xl mx-auto text-center"}>
          {eyebrow && (
            <div
              className={`inline-flex items-center gap-2 rounded-full border border-[#16730F]/20 bg-[#EAF4E9] px-3.5 py-1.5 text-[11px] sm:text-xs font-semibold tracking-[0.14em] uppercase text-[#16730F] mb-4 ${
                isLeft ? "" : "mx-auto"
              }`}
            >
              {EyebrowIcon && <EyebrowIcon className="w-3.5 h-3.5 shrink-0" />}
              <span>{eyebrow}</span>
            </div>
          )}

          <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-[#1A3E32] leading-[1.15]">
            {titlePrefix}{" "}
            {titleHighlight && (
              <span className="text-[#16730F]">{titleHighlight}</span>
            )}
          </h1>

          {subtitle && (
            <p className="mt-4 text-sm sm:text-base lg:text-[17px] text-[#4A635A] leading-relaxed">
              {subtitle}
            </p>
          )}

          {metaItems.length > 0 && (
            <div
              className={`mt-6 flex flex-wrap items-center gap-2.5 ${
                isLeft ? "justify-start" : "justify-center"
              }`}
            >
              {metaItems.map((item) => {
                const Icon = item.icon;
                return (
                  <span
                    key={item.label}
                    className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#1A3E32]/12 px-3.5 py-1.5 text-xs font-medium text-[#1A3E32] shadow-2xs"
                  >
                    {Icon && (
                      <Icon className="w-3.5 h-3.5 text-[#16730F] shrink-0" />
                    )}
                    <span>{item.label}</span>
                  </span>
                );
              })}
            </div>
          )}

          {actions.length > 0 && (
            <div
              className={`mt-7 flex flex-wrap items-center gap-3 ${
                isLeft ? "justify-start" : "justify-center"
              }`}
            >
              {actions.map((action) => {
                const baseClass =
                  action.variant === "secondary"
                    ? "inline-flex items-center gap-2 rounded-full border border-[#1A3E32]/20 bg-white px-5 py-2.5 text-sm font-semibold text-[#1A3E32] hover:border-[#16730F] hover:text-[#16730F] transition-colors shadow-2xs"
                    : "inline-flex items-center gap-2 rounded-full bg-[#16730F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1A3E32] transition-colors shadow-sm";

                const content = (
                  <>
                    <span>{action.label}</span>
                    {action.showArrow !== false && (
                      <ArrowRight
                        className={`w-4 h-4 ${
                          action.variant === "secondary"
                            ? "text-[#16730F]"
                            : "text-[#FFB547]"
                        }`}
                      />
                    )}
                  </>
                );

                if (action.href) {
                  return (
                    <a
                      key={action.label}
                      href={action.href}
                      className={baseClass}
                    >
                      {content}
                    </a>
                  );
                }

                if (action.hashTo) {
                  return (
                    <HashLink
                      key={action.label}
                      smooth
                      to={action.hashTo}
                      className={baseClass}
                    >
                      {content}
                    </HashLink>
                  );
                }

                return (
                  <Link
                    key={action.label}
                    to={action.to || "/"}
                    className={baseClass}
                  >
                    {content}
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {children && <div className="mt-9">{children}</div>}
      </div>
    </section>
  );
}
