import React, { useEffect, useMemo, useState } from "react";
import { Building2, Check, Search, Users, X } from "lucide-react";
import Button from "../../../ui/Button";
import RecruiterSelect from "../../../recruiter/RecruiterSelect";
import { fetchRecruiters } from "../../../../services/recruitersApi";
import {
  formatCompanyAgeLabel,
  formatEmployeeCountLabel,
} from "../../../../constants/companyProfileOptions";
import {
  AUDIENCE_OPTIONS,
  TARGET_COMPANY_AGES,
  TARGET_EMPLOYEE_COUNTS,
  TARGET_INDUSTRIES,
  TARGET_ROLES,
  TARGET_SECTORS,
} from "../pitchModalConstants";

export default function Step4Audience({
  selectedAudiences = [],
  selectedIndustries = [],
  selectedRoles = [],
  selectedEmployeeCounts = [],
  selectedCompanyAges = [],
  selectedCompanies = [],
  onToggleAudience,
  onToggleIndustry,
  onToggleRole,
  onToggleEmployeeCount,
  onToggleCompanyAge,
  onToggleCompany,
  onSetSelectedCompanies,
}) {
  const [companies, setCompanies] = useState([]);
  const [loadingCompanies, setLoadingCompanies] = useState(false);
  const [companySearch, setCompanySearch] = useState("");
  const [showAllCompanies, setShowAllCompanies] = useState(false);

  useEffect(() => {
    let active = true;
    setLoadingCompanies(true);
    fetchRecruiters({ limit: 80 })
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res)
          ? res
          : Array.isArray(res?.recruiters)
            ? res.recruiters
            : [];
        // Keep real recruiter/company records with a valid id
        setCompanies(list.filter((r) => r && r.id));
      })
      .catch(() => {
        if (active) setCompanies([]);
      })
      .finally(() => {
        if (active) setLoadingCompanies(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sectorDropdownOptions = useMemo(() => {
    const merged = new Set([...TARGET_SECTORS, ...TARGET_INDUSTRIES]);
    return Array.from(merged);
  }, []);

  const matchingCompanies = useMemo(() => {
    const query = companySearch.trim().toLowerCase();
    const sectorSet = new Set(selectedIndustries.map((s) => s.toLowerCase()));
    const sizeSet = new Set(selectedEmployeeCounts);
    const ageSet = new Set(selectedCompanyAges);

    return companies.filter((c) => {
      const name = String(c.companyName || c.name || "").toLowerCase();
      const sector = String(c.sector || "").toLowerCase();
      const location = String(c.location || "").toLowerCase();

      if (
        query &&
        !name.includes(query) &&
        !sector.includes(query) &&
        !location.includes(query)
      ) {
        return false;
      }

      if (showAllCompanies) return true;

      if (sectorSet.size > 0) {
        if (!sector) return false;
        const matchesSector = Array.from(sectorSet).some(
          (sel) => sector === sel || sector.includes(sel) || sel.includes(sector)
        );
        if (!matchesSector) return false;
      }

      if (sizeSet.size > 0 && (!c.employeeCount || !sizeSet.has(c.employeeCount))) {
        return false;
      }

      if (ageSet.size > 0 && (!c.companyAge || !ageSet.has(c.companyAge))) {
        return false;
      }

      return true;
    });
  }, [
    companies,
    companySearch,
    selectedIndustries,
    selectedEmployeeCounts,
    selectedCompanyAges,
    showAllCompanies,
  ]);

  const selectedCompanyIds = useMemo(
    () => new Set(selectedCompanies.map((c) => String(c.id))),
    [selectedCompanies]
  );

  const handleSectorSelectChange = (e) => {
    const val = String(e.target.value || "").trim();
    if (!val) return;
    if (!selectedIndustries.includes(val)) {
      onToggleIndustry?.(val);
    }
  };

  const toCompanyRef = (c) => ({
    id: c.id,
    name: c.companyName || c.name || "Company",
    sector: c.sector || null,
    employeeCount: c.employeeCount || null,
    companyAge: c.companyAge || null,
    avatarUrl: c.avatarUrl || null,
    location: c.location || null,
  });

  const handleSelectAllMatching = () => {
    if (!onSetSelectedCompanies || matchingCompanies.length === 0) return;
    const map = new Map(selectedCompanies.map((c) => [String(c.id), c]));
    matchingCompanies.forEach((c) => {
      map.set(String(c.id), toCompanyRef(c));
    });
    onSetSelectedCompanies(Array.from(map.values()));
  };

  const extraSelectedSectors = selectedIndustries.filter(
    (s) => !TARGET_INDUSTRIES.includes(s)
  );

  return (
    <div className="space-y-4 sm:space-y-5">
      <div>
        <h3 className="text-lg sm:text-xl font-bold text-[#1A3E32]">
          Who should see this Pitch?
        </h3>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5 sm:mt-1">
          Target your Pitch by sector, company size, company age, or specific organizations.
        </p>
      </div>

      <div>
        <span className="block text-[11px] sm:text-xs font-bold text-gray-800 uppercase tracking-wide mb-2">
          AUDIENCE
        </span>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
          {AUDIENCE_OPTIONS.map((aud) => {
            const isSelected = selectedAudiences.includes(aud.id);
            return (
              <div
                key={aud.id}
                onClick={() => onToggleAudience(aud.id)}
                className={`p-3 sm:p-3.5 rounded-xl sm:rounded-2xl border-2 transition-all cursor-pointer flex items-center justify-between gap-2.5 ${
                  isSelected
                    ? "border-[#16730F] bg-green-50/30 shadow-sm"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <h4 className="font-bold text-xs sm:text-sm text-[#1A3E32]">
                    {aud.title}
                  </h4>
                  <p className="text-[11px] text-gray-500 leading-snug mt-0.5">
                    {aud.description}
                  </p>
                </div>

                <div
                  className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                    isSelected
                      ? "bg-[#16730F] border-[#16730F] text-white"
                      : "border-gray-300"
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="pt-1 sm:pt-2 space-y-4">
        <span className="block text-[11px] sm:text-xs font-bold text-gray-800 uppercase tracking-wide">
          TARGET <span className="text-gray-400 font-normal">(optional)</span>
        </span>

        {/* Sectors */}
        <div>
          <span className="block text-[10px] sm:text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5 sm:mb-2">
            TARGET SECTORS &amp; INDUSTRIES
          </span>
          <div className="flex flex-wrap gap-1.5 sm:gap-2 mb-2.5">
            {TARGET_INDUSTRIES.map((ind) => {
              const isSelected = selectedIndustries.includes(ind);
              return (
                <Button
                  key={ind}
                  size="sm"
                  variant={isSelected ? "primary" : "outline"}
                  onClick={() => onToggleIndustry(ind)}
                  className={`font-medium ${
                    isSelected
                      ? "shadow-sm"
                      : "text-gray-700 hover:border-gray-300 font-normal"
                  }`}
                >
                  {ind}
                </Button>
              );
            })}
            {extraSelectedSectors.map((ind) => (
              <Button
                key={ind}
                size="sm"
                variant="primary"
                onClick={() => onToggleIndustry(ind)}
                className="font-medium shadow-sm flex items-center gap-1"
              >
                <span>{ind}</span>
                <X className="w-3 h-3" />
              </Button>
            ))}
          </div>

          <RecruiterSelect
            name="target_sector_picker"
            value=""
            onChange={handleSectorSelectChange}
            options={sectorDropdownOptions}
            placeholder="Add another sector (e.g. Healthcare, FinTech, Energy)..."
            searchPlaceholder="Search all sectors..."
            searchable
            creatable
            createHint="Add custom sector"
          />
        </div>

        {/* Company Size & Company Age Filters */}
        {(onToggleEmployeeCount || onToggleCompanyAge) && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 rounded-2xl border border-gray-200 bg-gray-50/60 p-3 sm:p-4">
            {onToggleEmployeeCount && (
              <div>
                <span className="block text-[10px] sm:text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                  NUMBER OF EMPLOYEES
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_EMPLOYEE_COUNTS.map((opt) => {
                    const isSelected = selectedEmployeeCounts.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onToggleEmployeeCount(opt.value)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                          isSelected
                            ? "bg-[#16730F] text-white border-[#16730F]"
                            : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {opt.value}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {onToggleCompanyAge && (
              <div>
                <span className="block text-[10px] sm:text-[11px] font-bold text-gray-600 uppercase tracking-wide mb-1.5">
                  COMPANY AGE (YEARS)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {TARGET_COMPANY_AGES.map((opt) => {
                    const isSelected = selectedCompanyAges.includes(opt.value);
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => onToggleCompanyAge(opt.value)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-medium border transition cursor-pointer ${
                          isSelected
                            ? "bg-[#16730F] text-white border-[#16730F]"
                            : "bg-white text-gray-700 border-gray-200 hover:border-gray-300"
                        }`}
                      >
                        {opt.value} yrs
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Specific Companies in Selected Sectors */}
        {onToggleCompany && (
          <div className="rounded-2xl border border-gray-200 bg-white p-3 sm:p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-gray-700 uppercase tracking-wide">
                  <Building2 className="w-3.5 h-3.5 text-[#16730F]" />
                  TARGET SPECIFIC COMPANIES
                  {selectedCompanies.length > 0 && (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#16730F] border border-emerald-200 text-[10px] font-bold normal-case">
                      {selectedCompanies.length} selected
                    </span>
                  )}
                </span>
                <p className="text-[11px] text-gray-500 mt-0.5">
                  Pick corporate employers &amp; companies matching your selected sectors to direct your Pitch.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {matchingCompanies.length > 0 && onSetSelectedCompanies && (
                  <button
                    type="button"
                    onClick={handleSelectAllMatching}
                    className="text-[11px] font-semibold text-[#16730F] hover:underline cursor-pointer"
                  >
                    Select matching ({matchingCompanies.length})
                  </button>
                )}
                {selectedCompanies.length > 0 && onSetSelectedCompanies && (
                  <button
                    type="button"
                    onClick={() => onSetSelectedCompanies([])}
                    className="text-[11px] font-semibold text-gray-500 hover:text-gray-700 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Selected company chips */}
            {selectedCompanies.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {selectedCompanies.map((c) => (
                  <span
                    key={c.id}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-[#16730F] border border-emerald-200 text-[11px] font-semibold"
                  >
                    <span>{c.name}</span>
                    {c.sector && (
                      <span className="text-emerald-700/75 font-normal">
                        · {c.sector}
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleCompany(c)}
                      className="hover:text-emerald-900 cursor-pointer"
                      aria-label={`Remove ${c.name}`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            {/* Search & Show-all toggle */}
            <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
              <div className="relative flex-1">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={companySearch}
                  onChange={(e) => setCompanySearch(e.target.value)}
                  placeholder="Search companies by name, sector, or city..."
                  className="w-full h-9 pl-8 pr-3 rounded-xl border border-gray-200 text-xs text-gray-800 focus:outline-none focus:ring-2 focus:ring-[#16730F]/20 focus:border-[#16730F]"
                />
              </div>
              {(selectedIndustries.length > 0 ||
                selectedEmployeeCounts.length > 0 ||
                selectedCompanyAges.length > 0) && (
                <button
                  type="button"
                  onClick={() => setShowAllCompanies((v) => !v)}
                  className="text-[11px] font-semibold text-[#16730F] hover:underline whitespace-nowrap cursor-pointer self-start sm:self-auto"
                >
                  {showAllCompanies ? "Apply sector/size filters" : "Show all companies"}
                </button>
              )}
            </div>

            {/* Company list */}
            {loadingCompanies ? (
              <p className="text-xs text-gray-400 py-2">Loading companies...</p>
            ) : matchingCompanies.length === 0 ? (
              <p className="text-xs text-gray-500 py-2">
                {companies.length === 0
                  ? "No registered corporate companies available yet."
                  : "No companies match the current sector/size filters. Try broadening filters or clicking \"Show all companies\"."}
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1 nfl-scroll">
                {matchingCompanies.map((company) => {
                  const companyRef = toCompanyRef(company);
                  const checked = selectedCompanyIds.has(String(company.id));
                  return (
                    <button
                      key={company.id}
                      type="button"
                      onClick={() => onToggleCompany(companyRef)}
                      className={`text-left p-2.5 rounded-xl border transition flex items-start justify-between gap-2 cursor-pointer ${
                        checked
                          ? "border-[#16730F] bg-emerald-50/40"
                          : "border-gray-200 hover:border-gray-300 bg-white"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[#1A3E32] truncate">
                          {companyRef.name}
                        </p>
                        <div className="flex flex-wrap items-center gap-1 mt-0.5 text-[10px] text-gray-500">
                          {company.sector && <span>{company.sector}</span>}
                          {company.employeeCount && (
                            <span className="inline-flex items-center gap-0.5">
                              · <Users className="w-2.5 h-2.5" />{" "}
                              {formatEmployeeCountLabel(company.employeeCount)}
                            </span>
                          )}
                          {company.companyAge && (
                            <span>· {formatCompanyAgeLabel(company.companyAge)}</span>
                          )}
                        </div>
                      </div>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mt-0.5 ${
                          checked
                            ? "bg-[#16730F] border-[#16730F] text-white"
                            : "border-gray-300"
                        }`}
                      >
                        {checked && <Check className="w-2.5 h-2.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div>
          <span className="block text-[10px] sm:text-[11px] font-bold text-gray-500 uppercase tracking-wide mb-1.5 sm:mb-2">
            TARGET ROLES & FUNCTIONS
          </span>
          <div className="flex flex-wrap gap-1.5 sm:gap-2">
            {TARGET_ROLES.map((role) => {
              const isSelected = selectedRoles.includes(role);
              return (
                <Button
                  key={role}
                  size="sm"
                  variant={isSelected ? "primary" : "outline"}
                  onClick={() => onToggleRole(role)}
                  className={`font-medium ${
                    isSelected
                      ? "shadow-sm"
                      : "text-gray-700 hover:border-gray-300 font-normal"
                  }`}
                >
                  {role}
                </Button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
