import React, { memo } from "react";
import { FaCheck, FaGlobeAfrica, FaMapMarkerAlt } from "react-icons/fa";
import useCountryStateOptions from "../../hooks/useCountryStateOptions";

/**
 * Reusable Country + dependent State filter pair for the Advanced Search Engine.
 * Supports both light (main SearchCriteria) and dark (JobSearchFormGreen sidebar) themes.
 */
const CountryStateFilterGroup = memo(
  ({
    title,
    subtitle,
    icon = "location",
    countryId,
    countryLabel,
    countryHelper,
    countryPlaceholder = "Enter or select country",
    countryValue = "",
    stateId,
    stateLabel,
    stateHelper,
    statePlaceholder = "Select or enter state",
    stateEmptyPlaceholder = "Select a country first",
    stateValue = "",
    idPrefix = "",
    onChange,
    variant = "light",
    layout = "grid",
  }) => {
    const { countries, states, loadingStates } =
      useCountryStateOptions(countryValue);

    const countryDomId = `${idPrefix}${countryId}`;
    const stateDomId = `${idPrefix}${stateId}`;

    const isDark = variant === "dark";
    const hasCountry = String(countryValue || "").trim() !== "";
    const noPresetStates = hasCountry && !loadingStates && states.length === 0;
    const stateDisabled = !hasCountry;

    const containerClass = isDark
      ? "rounded-xl border border-white/15 bg-white/[0.04] p-3 sm:p-4 space-y-3"
      : "rounded-2xl border border-gray-200/90 bg-[#F9FBF9] p-3 sm:p-4 space-y-3";

    const headerTitleClass = isDark
      ? "text-white text-xs font-semibold tracking-wide uppercase"
      : "text-[#1A3E32] text-xs font-bold tracking-wide uppercase";

    const headerSubtitleClass = isDark
      ? "text-white/70 text-[11px] leading-snug mt-0.5"
      : "text-gray-500 text-xs leading-snug mt-0.5";

    const labelClass = isDark
      ? "text-[#ffffff] text-sm sm:text-[12px] font-medium block mb-1"
      : "text-[#16730F] text-sm sm:text-[12px] font-medium block mb-1";

    const helperClass = isDark
      ? "text-white/65 text-[11px] leading-snug mb-1.5"
      : "text-gray-500 text-[11px] leading-snug mb-1.5";

    const inputBaseClass = isDark
      ? "w-full rounded-xl px-4 py-2 sm:py-3 pr-10 border border-[#556B1F] bg-transparent focus:outline-none focus:ring-2 focus:ring-[#16730F] text-[#ffffff] placeholder:text-white/45 text-sm sm:text-base transition-colors"
      : "w-full rounded-xl px-4 py-2 sm:py-3 pr-10 border border-gray-300 focus:outline-none focus:ring-2 focus:ring-[#16730F] bg-white text-gray-800 placeholder:text-gray-400 text-sm sm:text-base transition-colors";

    const disabledClass = isDark
      ? "opacity-50 cursor-not-allowed bg-white/5"
      : "opacity-60 cursor-not-allowed bg-gray-100";

    const resolvedStatePlaceholder = !hasCountry
      ? stateEmptyPlaceholder
      : loadingStates
        ? "Loading states..."
        : noPresetStates
          ? "Enter state or region"
          : statePlaceholder;

    const IconComponent = icon === "origin" ? FaGlobeAfrica : FaMapMarkerAlt;

    return (
      <div className={containerClass}>
        {(title || subtitle) && (
          <div className="flex items-start gap-2.5 pb-1 border-b border-current/10">
            <span
              className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                isDark
                  ? "bg-white/10 text-green-300"
                  : "bg-[#16730F]/10 text-[#16730F]"
              }`}
              aria-hidden="true"
            >
              <IconComponent className="h-3.5 w-3.5" />
            </span>
            <div className="min-w-0">
              {title && <p className={headerTitleClass}>{title}</p>}
              {subtitle && <p className={headerSubtitleClass}>{subtitle}</p>}
            </div>
          </div>
        )}

        <div
          className={
            layout === "grid"
              ? "grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4"
              : "space-y-3"
          }
        >
          {/* Country input */}
          <div className="w-full min-w-0">
            <label htmlFor={countryDomId} className={labelClass}>
              {countryLabel}
            </label>
            {countryHelper && <p className={helperClass}>{countryHelper}</p>}
            <div className="relative">
              <input
                list={`${countryDomId}List`}
                id={countryDomId}
                name={countryId}
                value={countryValue}
                onChange={onChange}
                className={inputBaseClass}
                placeholder={countryPlaceholder}
                autoComplete="off"
              />
              {hasCountry && (
                <FaCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 text-base pointer-events-none" />
              )}
              <datalist id={`${countryDomId}List`}>
                {countries.map((country) => (
                  <option key={country} value={country} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Dependent State input */}
          <div className="w-full min-w-0">
            <label htmlFor={stateDomId} className={labelClass}>
              {stateLabel}
            </label>
            {stateHelper && <p className={helperClass}>{stateHelper}</p>}
            <div className="relative">
              <input
                list={
                  !stateDisabled && states.length > 0
                    ? `${stateDomId}List`
                    : undefined
                }
                id={stateDomId}
                name={stateId}
                value={stateValue}
                onChange={onChange}
                disabled={stateDisabled}
                className={`${inputBaseClass} ${stateDisabled ? disabledClass : ""}`}
                placeholder={resolvedStatePlaceholder}
                autoComplete="off"
              />
              {String(stateValue || "").trim() !== "" && !stateDisabled && (
                <FaCheck className="absolute right-3 top-1/2 -translate-y-1/2 text-green-500 text-base pointer-events-none" />
              )}
              {!stateDisabled && states.length > 0 && (
                <datalist id={`${stateDomId}List`}>
                  {states.map((stateName) => (
                    <option key={stateName} value={stateName} />
                  ))}
                </datalist>
              )}
            </div>
            {noPresetStates && (
              <p
                className={`mt-1.5 text-[11px] leading-snug ${
                  isDark ? "text-white/65" : "text-gray-500"
                }`}
              >
                No preset states listed for this country — you can type a state or region manually.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  },
);

CountryStateFilterGroup.displayName = "CountryStateFilterGroup";

export default CountryStateFilterGroup;
