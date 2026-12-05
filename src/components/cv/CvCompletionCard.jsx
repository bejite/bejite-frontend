import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Circle,
  FileCheck2,
  Sparkles,
} from "lucide-react";

const TONE_STYLES = {
  emerald: {
    ringStroke: "#16730F",
    barBg: "bg-gradient-to-r from-[#16730F] to-emerald-500",
    pillBg: "bg-emerald-50 text-[#16730F] border-emerald-200",
    darkPillBg: "bg-emerald-500/20 text-emerald-100 border-emerald-300/35",
    percentText: "text-[#16730F]",
  },
  amber: {
    ringStroke: "#D97706",
    barBg: "bg-gradient-to-r from-amber-500 to-[#FFB547]",
    pillBg: "bg-amber-50 text-amber-800 border-amber-200",
    darkPillBg: "bg-amber-400/20 text-amber-100 border-amber-300/35",
    percentText: "text-amber-700",
  },
  rose: {
    ringStroke: "#E11D48",
    barBg: "bg-gradient-to-r from-rose-500 to-rose-400",
    pillBg: "bg-rose-50 text-rose-700 border-rose-200",
    darkPillBg: "bg-rose-500/20 text-rose-100 border-rose-300/35",
    percentText: "text-rose-700",
  },
};

function ProgressRing({
  percentage,
  size = 68,
  strokeWidth = 6,
  strokeColor = "#16730F",
  trackColor = "#E2E8F0",
  textClassName = "text-base font-extrabold text-[#1A3E32]",
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, Number(percentage) || 0));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className="transition-[stroke-dashoffset] duration-500 ease-out"
        />
      </svg>
      <span
        className={`absolute inset-0 flex items-center justify-center tabular-nums ${textClassName}`}
      >
        {clamped}%
      </span>
    </div>
  );
}

/**
 * Reusable CV / Resume Completion Percentage Counter.
 *
 * Variants:
 * - "card": Full breakdown card for Profile sidebar / CV tab (interactive for own profile, read-only for visitors)
 * - "banner": Compact live progress bar for the 7-step CV Builder / Edit Profile header
 * - "pill": Lightweight inline badge for tabs, headers, and ASE candidate summaries
 */
export default function CvCompletionCard({
  completion,
  variant = "card",
  interactive = false,
  isEditMode = true,
  surface = "light",
  defaultExpanded = false,
  className = "",
}) {
  const navigate = useNavigate();
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (!completion) return null;

  const {
    percentage,
    completedCount,
    totalCount,
    sections = [],
    nextRecommendation,
    tier,
  } = completion;
  const styles = TONE_STYLES[tier?.tone] || TONE_STYLES.emerald;

  const resolveSectionPath = (section) =>
    isEditMode ? section.editPath : section.createPath;

  if (variant === "pill") {
    const isDark = surface === "dark";
    return (
      <span
        data-testid="cv-completion-pill"
        title={`CV / Resume Completion: ${percentage}% (${completedCount}/${totalCount} sections complete)`}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tabular-nums shrink-0 ${
          isDark ? styles.darkPillBg : styles.pillBg
        } ${className}`}
      >
        <FileCheck2 className="w-3 h-3 shrink-0" />
        <span>CV {percentage}%</span>
      </span>
    );
  }

  if (variant === "banner") {
    const remainingGain = nextRecommendation
      ? nextRecommendation.weight - nextRecommendation.earned
      : 0;

    return (
      <div
        data-testid="cv-completion-banner"
        className={`max-w-4xl mx-auto mb-5 rounded-2xl border border-slate-200/90 bg-white px-4 py-3.5 sm:px-5 sm:py-4 shadow-xs ${className}`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <ProgressRing
              percentage={percentage}
              size={52}
              strokeWidth={5}
              strokeColor={styles.ringStroke}
              textClassName={`text-xs font-extrabold ${styles.percentText}`}
            />
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <p className="text-sm font-bold text-[#1A3E32]">
                  CV / Resume Completion
                </p>
                <span
                  className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${styles.pillBg}`}
                >
                  {tier?.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {completedCount} of {totalCount} CV sections complete
                {nextRecommendation && remainingGain > 0
                  ? ` · Next boost: ${nextRecommendation.label} (+${remainingGain}%)`
                  : " · Everything looks great!"}
              </p>
            </div>
          </div>

          <div className="w-full sm:w-44 shrink-0 space-y-1">
            <div className="flex items-center justify-between text-[11px] font-bold">
              <span className="text-slate-500">Progress</span>
              <span className={`tabular-nums ${styles.percentText}`}>
                {percentage}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="CV completion percentage"
              className="h-2 w-full rounded-full bg-slate-100 overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${styles.barBg}`}
                style={{ width: `${percentage}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default: full "card" variant (Profile sidebar / CV overview / ASE full profile)
  const remainingGain = nextRecommendation
    ? nextRecommendation.weight - nextRecommendation.earned
    : 0;

  return (
    <section
      data-testid="cv-completion-card"
      aria-label="Candidate CV completion percentage"
      className={`bg-white rounded-3xl shadow-sm border border-slate-200/80 p-5 sm:p-6 transition-all hover:border-slate-300 ${className}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 pb-3.5 mb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#16730F] flex items-center justify-center shrink-0 border border-emerald-100 shadow-2xs">
            <FileCheck2 className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <h3 className="text-sm sm:text-base font-bold text-[#1A3E32] truncate">
              CV / Resume Strength
            </h3>
          </div>
        </div>

        <span
          className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${styles.pillBg}`}
        >
          {tier?.label}
        </span>
      </div>

      {/* Ring + Summary */}
      <div className="flex items-center gap-4">
        <ProgressRing
          percentage={percentage}
          size={72}
          strokeWidth={6}
          strokeColor={styles.ringStroke}
          textClassName={`text-base font-extrabold ${styles.percentText}`}
        />

        <div className="min-w-0 flex-1 space-y-1.5">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-bold text-slate-800">
              {completedCount} of {totalCount} sections complete
            </p>
            <span
              className={`text-sm font-extrabold tabular-nums ${styles.percentText}`}
            >
              {percentage}%
            </span>
          </div>

          <div
            role="progressbar"
            aria-valuenow={percentage}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="CV completion percentage"
            className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ease-out ${styles.barBg}`}
              style={{ width: `${percentage}%` }}
            />
          </div>

          <p className="text-[11px] text-slate-500 leading-snug">
            {tier?.description}
          </p>
        </div>
      </div>

      {/* Next best action (own profile when < 100%) */}
      {interactive && nextRecommendation && remainingGain > 0 && (
        <div className="mt-4 rounded-2xl border border-[#16730F]/20 bg-[#EAF4E9]/65 p-3.5 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#16730F] flex items-center gap-1">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span>Recommended Next Step</span>
            </p>
            <p className="text-xs font-semibold text-[#1A3E32] mt-0.5 truncate">
              Complete {nextRecommendation.label} (+{remainingGain}%)
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate(resolveSectionPath(nextRecommendation))}
            className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-[#16730F] hover:bg-[#145a0c] px-3 py-1.5 text-xs font-bold text-white transition-colors cursor-pointer shadow-2xs"
          >
            <span>Add</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      )}

      {/* Collapsible section checklist */}
      <div className="mt-4 pt-3 border-t border-slate-100">
        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          aria-expanded={expanded}
          className="w-full flex items-center justify-between gap-2 text-xs font-bold text-slate-600 hover:text-[#16730F] transition-colors cursor-pointer"
        >
          <span>
            {expanded ? "Hide CV checklist" : "View CV section breakdown"}
          </span>
          <ChevronDown
            className={`w-4 h-4 transition-transform duration-200 ${
              expanded ? "rotate-180 text-[#16730F]" : ""
            }`}
          />
        </button>

        {expanded && (
          <ul className="mt-3 space-y-2">
            {sections.map((section) => {
              const remaining = Math.max(0, section.weight - section.earned);
              const rowContent = (
                <>
                  <div className="flex items-center gap-2.5 min-w-0">
                    {section.completed ? (
                      <CheckCircle2 className="w-4 h-4 text-[#16730F] shrink-0" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold truncate ${
                          section.completed
                            ? "text-slate-700"
                            : "text-slate-900"
                        }`}
                      >
                        {section.label}
                      </p>
                      {!section.completed && section.earned > 0 && (
                        <p className="text-[10px] text-amber-700 font-medium">
                          {section.hint}
                        </p>
                      )}
                    </div>
                  </div>

                  {section.completed ? (
                    <span className="shrink-0 text-[11px] font-bold text-[#16730F] bg-emerald-50 border border-emerald-200/80 px-2 py-0.5 rounded-full tabular-nums">
                      {section.weight}%
                    </span>
                  ) : (
                    <span className="shrink-0 text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full tabular-nums">
                      +{remaining}%
                    </span>
                  )}
                </>
              );

              if (interactive && !section.completed) {
                return (
                  <li key={section.key}>
                    <button
                      type="button"
                      onClick={() => navigate(resolveSectionPath(section))}
                      className="w-full text-left flex items-center justify-between gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 hover:bg-emerald-50/70 hover:border-[#16730F]/35 px-3 py-2 transition-colors cursor-pointer"
                    >
                      {rowContent}
                    </button>
                  </li>
                );
              }

              return (
                <li
                  key={section.key}
                  className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-white px-3 py-2"
                >
                  {rowContent}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
