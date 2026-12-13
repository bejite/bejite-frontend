import { INDUSTRY_OPTIONS } from "../data/jobTypeData";

const EXTRA_CORPORATE_SECTORS = [
  "Fintech",
  "Banking & Financial Services",
  "E-Commerce & Retail",
  "SaaS & Cloud",
  "Cybersecurity",
  "Oil & Gas",
  "Logistics & Supply Chain",
  "Media & Creative",
  "Education & EdTech",
  "Healthcare & Biotech",
  "Agriculture & AgriTech",
  "Consulting & Professional Services",
  "Real Estate & Construction",
  "Hospitality & Tourism",
  "Nonprofit & NGO",
  "Government & Public Sector",
  "Human Resources & Staffing",
  "Other",
];

export const COMPANY_SECTOR_OPTIONS = Array.from(
  new Set([
    ...EXTRA_CORPORATE_SECTORS,
    ...INDUSTRY_OPTIONS.filter(
      (item) => item && String(item).toLowerCase() !== "not available",
    ),
  ]),
).sort((a, b) => a.localeCompare(b));

export const COMPANY_EMPLOYEE_COUNT_OPTIONS = [
  { value: "1-10", label: "1-10 employees (Startup / Micro)" },
  { value: "11-50", label: "11-50 employees (Small Business)" },
  { value: "51-200", label: "51-200 employees (Growing Mid-Size)" },
  { value: "201-500", label: "201-500 employees (Mid-Market)" },
  { value: "501-1000", label: "501-1,000 employees (Large)" },
  { value: "1001-5000", label: "1,001-5,000 employees (Enterprise)" },
  { value: "5000+", label: "5,000+ employees (Global Enterprise)" },
];

export const COMPANY_AGE_OPTIONS = [
  { value: "0-4", label: "0-4 years (Early Stage / New)" },
  { value: "5-10", label: "5-10 years (Established)" },
  { value: "11-20", label: "11-20 years (Mature)" },
  { value: "21-50", label: "21-50 years (Long-Standing)" },
  { value: "50+", label: "50+ years (Heritage Enterprise)" },
];

export const COMPANY_TYPE_OPTIONS = [
  "Private Limited Company",
  "Publicly Listed Company",
  "Venture-Backed Startup",
  "SME / Family-Owned Business",
  "Nonprofit / NGO",
  "Government / Public Sector",
  "Recruitment / Staffing Agency",
  "Multinational Corporation",
];

export function formatEmployeeCountLabel(raw) {
  if (!raw) return "";
  const val = String(raw).trim();
  const match = COMPANY_EMPLOYEE_COUNT_OPTIONS.find(
    (opt) => opt.value.toLowerCase() === val.toLowerCase(),
  );
  if (match) return match.label;
  return /employee/i.test(val) ? val : `${val} employees`;
}

export function formatCompanyAgeLabel(raw) {
  if (!raw) return "";
  const val = String(raw).trim();
  const match = COMPANY_AGE_OPTIONS.find(
    (opt) => opt.value.toLowerCase() === val.toLowerCase(),
  );
  if (match) return match.label;
  return /year/i.test(val) ? val : `${val} years`;
}

export function extractCompanyMeta(record) {
  if (!record || typeof record !== "object") {
    return {
      sector: "",
      employeeCount: "",
      companyAge: "",
      companyType: "",
    };
  }

  const sector = String(
    record.sector ??
      record.industry_sector ??
      record.company_sector ??
      record.companySector ??
      record.industry ??
      "",
  ).trim();

  const employeeCount = String(
    record.employee_count ??
      record.employeeCount ??
      record.company_size ??
      record.companySize ??
      record.number_of_employees ??
      record.employees_count ??
      "",
  ).trim();

  const companyAge = String(
    record.company_age ??
      record.companyAge ??
      record.age_of_company ??
      record.years_in_operation ??
      "",
  ).trim();

  const companyType = String(
    record.company_type ??
      record.companyType ??
      record.organization_type ??
      "",
  ).trim();

  return {
    sector,
    employeeCount,
    companyAge,
    companyType,
  };
}
