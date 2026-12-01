import React from "react";

/**
 * Reusable editorial header band for Team / Leadership sections,
 * inspired by Meta Leadership and Microsoft Executive Biographies,
 * styled with Bejite brand tokens (#16730F, #1A3E32, #FFB547).
 */
export default function TeamSectionHeader({
  eyebrow = "BEJITE LEADERSHIP & TEAM",
  titlePrefix = "Team",
  titleHighlight = "Members",
  subtitle,
  tabs = [],
  activeTab,
  onTabChange,
}) {
  return (
    <section className="w-full bg-[#F6F8F6] border-b border-[#1A3E32]/10">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 pt-12 sm:pt-16 pb-8 sm:pb-10">
        <div className="max-w-3xl mx-auto text-center">
          {eyebrow && (
            <p className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase text-[#16730F] mb-3">
              {eyebrow}
            </p>
          )}
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-tight text-[#1A3E32] leading-tight">
            {titlePrefix}{" "}
            {titleHighlight && (
              <span className="text-[#16730F]">{titleHighlight}</span>
            )}
          </h1>
          {subtitle && (
            <p className="mt-4 text-sm sm:text-base text-[#4A635A] leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>

        {tabs.length > 0 && (
          <nav
            aria-label="Filter team members by department"
            className="mt-9 flex flex-wrap items-center justify-center gap-x-6 sm:gap-x-8 gap-y-2 border-b border-[#1A3E32]/12"
          >
            {tabs.map((tab) => {
              const isActive = tab.value === activeTab;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => onTabChange?.(tab.value)}
                  className={`relative pb-3 text-xs sm:text-sm font-semibold transition-colors ${
                    isActive
                      ? "text-[#16730F]"
                      : "text-[#4A635A] hover:text-[#1A3E32]"
                  }`}
                  aria-current={isActive ? "page" : undefined}
                >
                  <span>{tab.label}</span>
                  {typeof tab.count === "number" && (
                    <span
                      className={`ml-1.5 text-[11px] font-medium ${
                        isActive ? "text-[#16730F]/80" : "text-[#4A635A]/70"
                      }`}
                    >
                      ({tab.count})
                    </span>
                  )}
                  <span
                    className={`absolute left-0 right-0 bottom-0 h-[2.5px] rounded-full transition-all duration-200 ${
                      isActive
                        ? "bg-[#16730F] opacity-100 scale-x-100"
                        : "bg-transparent opacity-0 scale-x-75"
                    }`}
                  />
                </button>
              );
            })}
          </nav>
        )}
      </div>
    </section>
  );
}
