import React from "react";

/**
 * Structured content card for public editorial / legal / safety sections.
 * Includes sticky-header-safe scroll margin (`scroll-mt-24`) for hash anchors.
 */
export default function EditorialSectionCard({
  id,
  number = null,
  icon: Icon = null,
  title,
  subtitle = null,
  badge = null,
  tone = "default",
  children,
}) {
  const toneStyles =
    tone === "danger"
      ? "border-rose-200/90 bg-gradient-to-b from-rose-50/40 to-white"
      : tone === "emerald"
        ? "border-[#16730F]/20 bg-gradient-to-b from-[#EAF4E9]/45 to-white"
        : "border-[#1A3E32]/10 bg-white";

  const badgeTone =
    tone === "danger"
      ? "bg-rose-100 text-rose-700 border-rose-200"
      : "bg-[#EAF4E9] text-[#16730F] border-[#16730F]/15";

  return (
    <section
      id={id}
      className={`scroll-mt-24 rounded-2xl border p-6 sm:p-8 shadow-[0_2px_14px_rgba(26,62,50,0.04)] transition-shadow hover:shadow-[0_6px_22px_rgba(26,62,50,0.07)] ${toneStyles}`}
    >
      <div className="flex items-start justify-between gap-4 pb-4 mb-5 border-b border-[#1A3E32]/10">
        <div className="flex items-start gap-3.5 min-w-0">
          {number !== null && number !== undefined ? (
            <span
              className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-extrabold tracking-tight ${badgeTone}`}
            >
              {String(number).padStart(2, "0")}
            </span>
          ) : Icon ? (
            <span
              className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${badgeTone}`}
            >
              <Icon className="w-5 h-5" />
            </span>
          ) : null}

          <div className="min-w-0">
            <h2 className="text-lg sm:text-xl font-bold text-[#1A3E32] tracking-tight leading-snug">
              {title}
            </h2>
            {subtitle && (
              <p className="mt-1 text-xs sm:text-sm text-[#4A635A] leading-relaxed">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {badge && (
          <span className="shrink-0 inline-flex items-center rounded-full bg-[#F6F8F6] border border-[#1A3E32]/12 px-2.5 py-1 text-[11px] font-semibold text-[#4A635A]">
            {badge}
          </span>
        )}
      </div>

      <div className="space-y-4 text-sm sm:text-[15px] leading-relaxed text-[#2F473E]">
        {children}
      </div>
    </section>
  );
}
