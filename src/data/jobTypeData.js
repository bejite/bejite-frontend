import {
  getAllCountryNames,
} from "../utils/countryStateData";
import {
  JOBSEEKER_MODE,
  toJobseekerStatusValue,
  resolveJobseekerStatus,
  formatJobseekerModeLabel,
  JOBSEEKER_MODE_SHORT_LABEL,
} from "../utils/jobseekerMode";

export const JOB_TITLE_OPTIONS = [
  "Software Engineer",
  "Project Manager",
  "Data Analyst",
  "Graphic Designer",
  "Marketing Manager",
  "Sales Representative",
  "Customer Service Representative",
  "Product Manager",
  "Human Resources Specialist",
  "Administrative Assistant",
  "Accountant",
  "Financial Analyst",
  "Business Analyst",
  "UX/UI Designer",
  "Operations Manager",
  "IT Support Specialist",
  "Mechanical Engineer",
  "Civil Engineer",
  "Electrician",
  "Plumber",
  "Teacher",
  "Nurse",
  "Physician",
  "Pharmacist",
  "Legal Assistant",
  "Attorney",
  "Real Estate Agent",
  "Construction Worker",
  "Truck Driver",
  "Chef",
  "Not Available",
];

export const INDUSTRY_OPTIONS = [
  "Information Technology",
  "Technology",
  "Healthcare",
  "Finance",
  "Education",
  "Construction",
  "Manufacturing",
  "Retail",
  "Transportation and Logistics",
  "Hospitality",
  "Energy",
  "Telecommunications",
  "Real Estate",
  "Legal",
  "Marketing and Advertising",
  "Media and Entertainment",
  "Agriculture",
  "Aerospace",
  "Biotechnology",
  "Automotive",
  "Nonprofit",
  "Government",
  "Insurance",
  "Pharmaceuticals",
  "Environmental Services",
  "Engineering",
  "Consulting",
  "Human Resources",
  "Public Relations",
  "Utilities",
  "Mining",
  "Not Available",
];

export const COUNTRY_OPTIONS = getAllCountryNames();

export const WORK_TYPE_OPTIONS = [
  "Full-time",
  "NYSC Posting",
  "Part-time",
  "Contract",
  "Temporary",
  "Paid Internship",
  "Freelance",
  "Remote",
  "On-site",
  "Hybrid",
  "Commission-based",
  "Volunteer",
  "Seasonal",
  "Per diem",
  "Apprenticeship",
  "Consultant",
  "I.T (Industrial Training)",
];

export const CURRENCY_OPTIONS = [
  "Nigerian Naira (NGN)",
  "South African Rand (ZAR)",
  "Kenyan Shilling (KES)",
  "Ghanaian Cedi (GHS)",
  "Egyptian Pound (EGP)",
  "Moroccan Dirham (MAD)",
  "Tunisian Dinar (TND)",
  "Algerian Dinar (DZD)",
  "Ugandan Shilling (UGX)",
  "Tanzanian Shilling (TZS)",
  "Rwandan Franc (RWF)",
  "Burundian Franc (BIF)",
  "Ethiopian Birr (ETB)",
  "Sudanese Pound (SDG)",
  "South Sudanese Pound (SSP)",
  "Zambian Kwacha (ZMW)",
  "Malawian Kwacha (MWK)",
  "Botswana Pula (BWP)",
  "Namibian Dollar (NAD)",
  "Angolan Kwanza (AOA)",
  "Congolese Franc (CDF)",
  "Central African CFA Franc (XAF)",
  "West African CFA Franc (XOF)",
  "Sierra Leonean Leone (SLE)",
  "Liberian Dollar (LRD)",
  "Guinean Franc (GNF)",
  "Gambian Dalasi (GMD)",
  "Cape Verdean Escudo (CVE)",
  "Mauritian Rupee (MUR)",
  "Seychellois Rupee (SCR)",
  "Comorian Franc (KMF)",
  "Djiboutian Franc (DJF)",
  "Eritrean Nakfa (ERN)",
  "Somali Shilling (SOS)",
  "Libyan Dinar (LYD)",
  "Mauritanian Ouguiya (MRU)",
  "United States Dollar (USD)",
  "Euro (EUR)",
  "British Pound Sterling (GBP)",
  "Canadian Dollar (CAD)",
  "Australian Dollar (AUD)",
  "New Zealand Dollar (NZD)",
  "Swiss Franc (CHF)",
  "Swedish Krona (SEK)",
  "Norwegian Krone (NOK)",
  "Danish Krone (DKK)",
  "Japanese Yen (JPY)",
  "Chinese Yuan (CNY)",
  "Indian Rupee (INR)",
  "Singapore Dollar (SGD)",
  "Hong Kong Dollar (HKD)",
  "UAE Dirham (AED)",
  "Saudi Riyal (SAR)",
  "Turkish Lira (TRY)",
  "Brazilian Real (BRL)",
  "Mexican Peso (MXN)",
  "Russian Ruble (RUB)",
];

export const REMOTE_PREFERENCE_OPTIONS = [
  "Remote",
  "Remote First",
  "Remote Only",
  "Hybrid",
  "Work From Home (WFH)",
  "Distributed Team",
  "Telecommute",
  "Fully Remote",
  "Flexible Location",
  "Location Independent",
  "Virtual Position",
  "Cloud-Based Role",
  "Remote-Optional",
  "100% Remote",
  "Home-Based",
];

export const AVAILABILITY_OPTIONS = [
  "Immediate",
  "1 Week Notice",
  "2 Weeks Notice",
  "1 Month Notice",
  "Part-time Available",
  "Full-time Available",
  "Weekdays Only",
  "Weekends Only",
  "Evenings Only",
  "Flexible Hours",
  "On-Call",
  "Freelance Basis",
  "Seasonal Availability",
  "Temporary Availability",
  "Contractual Availability",
  "Not Currently Available",
  "Available Upon Request",
];

export const RATE_OPTIONS = ["Hourly rate", "Monthly Salary"];

export const currencyLabelFromCode = (code, options = CURRENCY_OPTIONS) => {
  if (!code) return "";
  const trimmed = String(code).trim();
  const byParen = options.find((opt) => opt.includes(`(${trimmed})`));
  if (byParen) return byParen;
  return options.find((opt) => opt.toLowerCase().includes(trimmed.toLowerCase())) || trimmed;
};

export const currencyCodeFromLabel = (label) =>
  label?.match(/\(([^)]+)\)$/)?.[1] || String(label || "").trim();

export {
  JOBSEEKER_MODE,
  toJobseekerStatusValue,
  resolveJobseekerStatus,
  formatJobseekerModeLabel,
  JOBSEEKER_MODE_SHORT_LABEL,
};

export const JOBSEEKER_STATUS_OPTIONS = [
  { value: JOBSEEKER_MODE.ACTIVE, label: "ACTIVE JOBSEEKER" },
  { value: JOBSEEKER_MODE.FREELANCER, label: "FREELANCER" },
  { value: JOBSEEKER_MODE.INACTIVE, label: "INACTIVE JOBSEEKER" },
];

export const RECRUITER_TYPE_OPTIONS = [
  { value: "Individual", label: "Individual" },
  { value: "Corporate", label: "Corporate" },
];

export const toRecruiterTypeValue = (raw, fallback = "Individual") => {
  const key = String(raw ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  if (key === "corporate") return "Corporate";
  if (key === "individual") return "Individual";
  return fallback;
};
