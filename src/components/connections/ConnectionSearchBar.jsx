import React, { useId, useState } from "react";
import {
  FaSearch,
  FaSlidersH,
  FaTimes,
  FaSyncAlt,
  FaBriefcase,
  FaMapMarkerAlt,
  FaGraduationCap,
  FaTools,
} from "react-icons/fa";
import { RecruiterSelect } from "../recruiter/recruiterOnboardingUi";
import {
  POPULAR_JOB_TITLE_SUGGESTIONS,
  POPULAR_LOCATION_SUGGESTIONS,
  POPULAR_SCHOOL_SUGGESTIONS,
  countActiveStructuredFilters,
  hasActiveConnectionFilters,
} from "../../utils/connectionSearch";

const FILTER_FIELDS = [
  {
    key: "jobTitle",
    label: "Job Title / Role",
    placeholder: "e.g. Growth Marketer, Frontend Developer",
    icon: FaBriefcase,
    suggestions: POPULAR_JOB_TITLE_SUGGESTIONS,
  },
  {
    key: "state",
    label: "State / Location",
    placeholder: "e.g. Lagos, Abuja, Rivers",
    icon: FaMapMarkerAlt,
    suggestions: POPULAR_LOCATION_SUGGESTIONS,
  },
  {
    key: "school",
    label: "School / Institution",
    placeholder: "e.g. University of Lagos, Covenant University",
    icon: FaGraduationCap,
    suggestions: POPULAR_SCHOOL_SUGGESTIONS,
  },
  {
    key: "skill",
    label: "Skills / Keyword",
    placeholder: "e.g. React, SEO, Data Analysis",
    icon: FaTools,
    suggestions: null,
  },
];

const CHIP_LABELS = {
  jobTitle: "Role",
  state: "State",
  school: "School",
  skill: "Skill",
};

const ConnectionSearchBar = ({
  searchQuery,
  onSearchQueryChange,
  filters,
  onFilterChange,
  onClearAll,
  placeholder = "Search by name, job title, state, school, or skill (e.g. Frontend Developer in Lagos)...",
  pageSize,
  onPageSizeChange,
  showRefresh = false,
  onRefresh,
  isRefreshing = false,
  isLoading = false,
  showStructuredFilters = true,
}) => {
  const idPrefix = useId();
  const [filtersOpen, setFiltersOpen] = useState(false);

  const activeFilterCount = countActiveStructuredFilters(filters);
  const anyActiveSearch = hasActiveConnectionFilters(searchQuery, filters);

  const activeFilterEntries = Object.entries(filters || {}).filter(
    ([, val]) => String(val ?? "").trim().length > 0,
  );

  return (
    <div className="mb-4 sm:mb-5 space-y-3">
      {/* Main search input + actions row */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-1 items-center gap-2 min-w-0">
          <div className="relative flex-1 min-w-0">
            <FaSearch
              aria-hidden="true"
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#1A3E32]/70 h-4 w-4 pointer-events-none"
            />
            <input
              type="text"
              aria-label="Search connections by name, job title, state, school, or skill"
              placeholder={placeholder}
              value={searchQuery}
              onChange={(e) => onSearchQueryChange?.(e.target.value)}
              className="w-full border-2 border-[#16730F] py-2.5 sm:py-3 pl-10 pr-10 rounded-2xl focus:outline-none focus:ring-2 focus:ring-[#16730F]/20 text-sm sm:text-base bg-white text-[#1A3E32] placeholder:text-gray-400 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchQueryChange?.("")}
                aria-label="Clear search text"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <FaTimes className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {showStructuredFilters && (
            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              aria-controls={`${idPrefix}-filters-panel`}
              className={`inline-flex items-center justify-center gap-2 px-3.5 py-2.5 sm:py-3 rounded-2xl border-2 text-xs sm:text-sm font-semibold transition-all shrink-0 min-h-[44px] cursor-pointer ${
                filtersOpen || activeFilterCount > 0
                  ? "border-[#16730F] bg-[#16730F] text-white shadow-xs"
                  : "border-gray-200 bg-white text-[#1A3E32] hover:border-[#16730F]/60 hover:bg-[#F6F8F6]"
              }`}
            >
              <FaSlidersH className="h-3.5 w-3.5" />
              <span className="hidden xs:inline sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[11px] font-bold leading-none ${
                    filtersOpen || activeFilterCount > 0
                      ? "bg-white text-[#16730F]"
                      : "bg-[#16730F] text-white"
                  }`}
                >
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}
        </div>

        <div className="flex items-center justify-between md:justify-end gap-2 shrink-0">
          {showRefresh && !anyActiveSearch && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing || isLoading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-semibold text-[#16730F] bg-[#16730F]/10 hover:bg-[#16730F]/20 active:scale-95 rounded-xl transition-all disabled:opacity-50 min-h-[38px] cursor-pointer"
              title="Refresh recommendations"
            >
              <FaSyncAlt
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>Refresh</span>
            </button>
          )}

          {onPageSizeChange && (
            <div className="flex items-center gap-2">
              <label
                htmlFor={`${idPrefix}-page-size`}
                className="text-xs sm:text-sm text-gray-600 whitespace-nowrap"
              >
                Page size
              </label>
              <RecruiterSelect
                name="pageSize"
                value={String(pageSize)}
                onChange={(e) => onPageSizeChange(Number(e.target.value))}
                options={[
                  { value: "10", label: "10" },
                  { value: "20", label: "20" },
                ]}
                placeholder="Page size"
              />
            </div>
          )}
        </div>
      </div>

      {/* Expandable multi-criteria filter panel */}
      {showStructuredFilters && filtersOpen && (
        <div
          id={`${idPrefix}-filters-panel`}
          className="rounded-2xl border border-[#16730F]/15 bg-[#F6F8F6] p-3.5 sm:p-4 space-y-3"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {FILTER_FIELDS.map((field) => {
              const Icon = field.icon;
              const inputId = `${idPrefix}-${field.key}`;
              const listId = field.suggestions ? `${inputId}-list` : undefined;
              const value = filters?.[field.key] ?? "";

              return (
                <div key={field.key} className="min-w-0">
                  <label
                    htmlFor={inputId}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[#1A3E32] mb-1"
                  >
                    <Icon className="h-3 w-3 text-[#16730F] shrink-0" />
                    <span className="truncate">{field.label}</span>
                  </label>
                  <div className="relative">
                    <input
                      id={inputId}
                      type="text"
                      list={listId}
                      value={value}
                      onChange={(e) =>
                        onFilterChange?.(field.key, e.target.value)
                      }
                      placeholder={field.placeholder}
                      className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 pr-7 text-xs sm:text-sm text-[#1A3E32] placeholder:text-gray-400 focus:border-[#16730F] focus:outline-none focus:ring-2 focus:ring-[#16730F]/15"
                    />
                    {value && (
                      <button
                        type="button"
                        onClick={() => onFilterChange?.(field.key, "")}
                        aria-label={`Clear ${field.label}`}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700 cursor-pointer"
                      >
                        <FaTimes className="h-3 w-3" />
                      </button>
                    )}
                    {listId && (
                      <datalist id={listId}>
                        {field.suggestions.map((option) => (
                          <option key={option} value={option} />
                        ))}
                      </datalist>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs text-gray-600">
            <p>
              Tip: You can also type phrases like{" "}
              <span className="font-semibold text-[#1A3E32]">
                &ldquo;Frontend Developer in Lagos&rdquo;
              </span>{" "}
              or{" "}
              <span className="font-semibold text-[#1A3E32]">
                &ldquo;Growth Marketer from UNILAG&rdquo;
              </span>
              .
            </p>
            {anyActiveSearch && (
              <button
                type="button"
                onClick={onClearAll}
                className="font-semibold text-[#16730F] hover:text-[#145a0c] underline underline-offset-2 cursor-pointer"
              >
                Clear all filters
              </button>
            )}
          </div>
        </div>
      )}

      {/* Active structured filter chips */}
      {showStructuredFilters && activeFilterEntries.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {activeFilterEntries.map(([key, value]) => (
            <span
              key={key}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAF4E9] border border-[#16730F]/20 text-xs font-medium text-[#1A3E32]"
            >
              <span className="text-[#16730F] font-semibold">
                {CHIP_LABELS[key] || key}:
              </span>
              <span className="max-w-[180px] truncate">{value}</span>
              <button
                type="button"
                onClick={() => onFilterChange?.(key, "")}
                aria-label={`Remove ${CHIP_LABELS[key] || key} filter`}
                className="ml-0.5 p-0.5 rounded-full hover:bg-[#16730F]/15 text-[#1A3E32] cursor-pointer"
              >
                <FaTimes className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
          <button
            type="button"
            onClick={onClearAll}
            className="text-xs font-semibold text-gray-500 hover:text-[#16730F] px-2 py-1 cursor-pointer"
          >
            Reset all
          </button>
        </div>
      )}
    </div>
  );
};

export default ConnectionSearchBar;
