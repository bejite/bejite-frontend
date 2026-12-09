export const skillOptions = [
  "Frontend Development",
  "Backend Development",
  "Full Stack Development",
  "UI/UX Design",
  "Mobile App Development",
  "DevOps",
  "Database Management",
  "Cloud Computing",
  "Cybersecurity",
  "Software Testing/QA",

  "JavaScript",
  "Python",
  "Java",
  "C++",
  "C#",
  "PHP",
  "Ruby",
  "SQL",
  "TypeScript",
  "Go",

  "Data Analysis",
  "Data Science",
  "Machine Learning",
  "Artificial Intelligence",
  "Big Data",
  "Data Engineering",
  "Business Intelligence",

  "Graphic Design",
  "Motion Graphics",
  "3D Modelling",
  "Video Editing",
  "Animation",

  "Digital Marketing",
  "SEO",
  "Content Creation",
  "Social Media Management",
  "Product Management",
  "Project Management",
  "Sales",
  "Customer Support",

  "Copywriting",
  "Technical Writing",
  "Translation",
  "Public Speaking",

  "Git",
  "Docker",
  "Kubernetes",
  "Jira",
  "Figma",
  "Adobe Photoshop",
  "Microsoft Office Suite",
  "Not Available",
];

export const SKILL_CATEGORY_OPTIONS = [
  "Internship",
  "Entry-Level",
  "Junior",
  "Mid-Level",
  "Senior",
  "Lead",
  "Manager",
  "Director",
  "Executive (C-Level)",
];

export const categoryOptions = [...SKILL_CATEGORY_OPTIONS];

const CATEGORY_CANONICAL_LOOKUP = new Map([
  ["internship", "Internship"],
  ["intern", "Internship"],
  ["entry-level", "Entry-Level"],
  ["entry level", "Entry-Level"],
  ["entrylevel", "Entry-Level"],
  ["junior", "Junior"],
  ["mid-level", "Mid-Level"],
  ["mid level", "Mid-Level"],
  ["midlevel", "Mid-Level"],
  ["senior", "Senior"],
  ["lead", "Lead"],
  ["manager", "Manager"],
  ["director", "Director"],
  ["executive (c-level)", "Executive (C-Level)"],
  ["executive", "Executive (C-Level)"],
  ["c-level", "Executive (C-Level)"],
  ["c level", "Executive (C-Level)"],
]);

export function normalizeSkillCategory(value) {
  if (value === null || value === undefined) return null;
  const key = String(value).replace(/\s+/g, " ").trim().toLowerCase();
  if (!key) return null;
  return CATEGORY_CANONICAL_LOOKUP.get(key) ?? null;
}

export function isValidSkillCategory(value) {
  return normalizeSkillCategory(value) !== null;
}

export const experienceOptions = Array.from({ length: 51 }, (_, i) => `${i}`);
