import React, { useEffect, useState } from "react";
import { ChevronDown, List } from "lucide-react";

/**
 * Sticky table-of-contents sidebar for long editorial / legal pages,
 * with IntersectionObserver scroll-spy and a compact mobile jump menu.
 */
export default function TableOfContentsSidebar({
  title = "On this page",
  items = [],
  footerCard = null,
}) {
  const [activeId, setActiveId] = useState(items[0]?.id || "");
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!items.length || typeof IntersectionObserver === "undefined") return;

    const elements = items
      .map((item) => document.getElementById(item.id))
      .filter(Boolean);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: "-96px 0px -60% 0px",
        threshold: 0.05,
      },
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [items]);

  const handleSelect = (id) => {
    setActiveId(id);
    setMobileOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
      if (window.history?.replaceState) {
        window.history.replaceState(null, "", `#${id}`);
      }
    }
  };

  if (!items.length) return null;

  return (
    <>
      {/* Mobile collapsible section jump menu */}
      <div className="lg:hidden mb-6">
        <div className="rounded-2xl border border-[#1A3E32]/12 bg-white shadow-2xs overflow-hidden">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left text-sm font-semibold text-[#1A3E32]"
          >
            <span className="inline-flex items-center gap-2 min-w-0">
              <List className="w-4 h-4 text-[#16730F] shrink-0" />
              <span className="truncate">{title}</span>
            </span>
            <ChevronDown
              className={`w-4 h-4 text-[#4A635A] shrink-0 transition-transform duration-200 ${
                mobileOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {mobileOpen && (
            <nav
              aria-label={title}
              className="border-t border-[#1A3E32]/10 px-3 py-2.5 max-h-72 overflow-y-auto nfl-scroll space-y-1"
            >
              {items.map((item) => {
                const isActive = item.id === activeId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelect(item.id)}
                    className={`w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                      isActive
                        ? "bg-[#EAF4E9] text-[#16730F] font-semibold"
                        : "text-[#4A635A] hover:bg-[#F6F8F6] hover:text-[#1A3E32]"
                    }`}
                  >
                    {item.shortNumber && (
                      <span className="text-[10px] font-bold opacity-75 shrink-0 w-5">
                        {item.shortNumber}
                      </span>
                    )}
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          )}
        </div>
      </div>

      {/* Desktop sticky sidebar */}
      <aside className="hidden lg:block lg:sticky lg:top-24 lg:self-start space-y-5">
        <div className="rounded-2xl border border-[#1A3E32]/10 bg-white p-4 shadow-[0_2px_14px_rgba(26,62,50,0.04)]">
          <p className="px-2.5 pb-2.5 mb-2 border-b border-[#1A3E32]/10 text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A635A]">
            {title}
          </p>
          <nav
            aria-label={title}
            className="space-y-0.5 max-h-[calc(100vh-18rem)] overflow-y-auto nfl-scroll pr-1"
          >
            {items.map((item) => {
              const isActive = item.id === activeId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  className={`group relative w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs transition-all ${
                    isActive
                      ? "bg-[#EAF4E9] text-[#16730F] font-semibold"
                      : "text-[#4A635A] font-medium hover:bg-[#F6F8F6] hover:text-[#1A3E32]"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-4 w-0.5 rounded-full shrink-0 transition-colors ${
                      isActive
                        ? "bg-[#16730F]"
                        : "bg-transparent group-hover:bg-[#1A3E32]/25"
                    }`}
                  />
                  {item.shortNumber && (
                    <span className="text-[10px] font-bold opacity-75 shrink-0 w-4">
                      {item.shortNumber}
                    </span>
                  )}
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {footerCard}
      </aside>
    </>
  );
}
