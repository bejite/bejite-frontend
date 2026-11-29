import { JOB_LEVEL_OPTIONS } from "../../data/jobTypeData";

export { JOB_LEVEL_OPTIONS };

export const EMPTY_SEARCH_FORM_DATA = {
  jobInput: "",
  industryInput: "",
  jobLevelInput: "",
  countryInput: "",
  stateInput: "",
  originCountryInput: "",
  originStateInput: "",
  workTypeInput: "",
  salaryInput: "",
  currencyInput: "",
  remoteInput: "",
  availabilityInput: "",
  rateInput: "",
  educationInput: "",
  skillInput: "",
  tribeInput: "",
  ageInput: "",
  genderInput: "",
  maritalInput: "",
};

export const JOB_TITLE_OPTIONS = [
  "Software Engineer",
  "Product Designer",
  "Data Analyst",
  "Project Manager",
  "Marketing Specialist",
];

export const INDUSTRY_OPTIONS = [
  "Technology",
  "Healthcare",
  "Finance",
  "Education",
  "Retail",
];

export const WORK_TYPE_OPTIONS = [
  "Full-time",
  "Part-time",
  "Contract",
  "Freelance",
  "Remote",
];

export const CURRENCY_OPTIONS = ["NGN", "USD", "EUR", "GBP", "CAD", "JPY"];

export const AVAILABILITY_OPTIONS = [
  "Immediately",
  "1-2 weeks",
  "1 month",
  "2 months",
  "3+ months",
];

export const RATE_OPTIONS = ["Hourly rate", "Monthly Salary"];

export const EDUCATION_OPTIONS = [
  "High School",
  "Secondary",
  "Associate Degree",
  "Bachelor's Degree",
  "Master's Degree",
  "PhD",
];

export const SKILL_OPTIONS = [
  "JavaScript",
  "React",
  "Node.js",
  "Python",
  "SQL",
  "Backend Development",
  "TypeScript",
  "UI/UX Design",
  "Figma",
  "AWS",
  "Product Management",
];

export const AGE_OPTIONS = ["18-24", "25-34", "35-44", "45-54", "55+"];

export const GENDER_OPTIONS = ["Male", "Female"];

export const MARITAL_OPTIONS = [
  "Single",
  "Married",
  "Divorced",
  "Widowed",
  "Separated",
];

export const REMOTE_PREFERENCE_OPTIONS = ["Remote", "Hybrid", "Onsite"];

/**
 * Updates candidate search form state and clears dependent state fields
 * whenever their parent country value changes.
 */
export function updateSearchFormData(prev, name, value) {
  const next = { ...prev, [name]: value };
  if (name === "countryInput" && value !== prev.countryInput) {
    next.stateInput = "";
  }
  if (name === "originCountryInput" && value !== prev.originCountryInput) {
    next.originStateInput = "";
  }
  return next;
}

export function countActiveSearchFilters(formData = {}) {
  return Object.values(formData).filter(
    (val) => String(val ?? "").trim() !== "",
  ).length;
}

