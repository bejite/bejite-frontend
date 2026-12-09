import {
  normalizeProfileSkills,
  resolveProfileSkillSource,
} from "./profileSkills.js";

const PLACEHOLDER_PHOTO_FRAGMENTS = [
  "photo_placeholder",
  "default-avatar",
  "default_avatar",
  "placeholder-avatar",
];

function nonEmptyString(value) {
  if (value === null || value === undefined) return false;
  return String(value).trim().length > 0;
}

function isRealProfilePhoto(value) {
  if (!nonEmptyString(value)) return false;
  const normalized = String(value).trim().toLowerCase();
  return !PLACEHOLDER_PHOTO_FRAGMENTS.some((fragment) =>
    normalized.includes(fragment),
  );
}

function unwrapBioRow(bioSource) {
  if (!bioSource) return null;
  if (Array.isArray(bioSource)) {
    return bioSource[0] && typeof bioSource[0] === "object"
      ? bioSource[0]
      : null;
  }
  return typeof bioSource === "object" ? bioSource : null;
}

function resolveArrayEntries(...sources) {
  for (const source of sources) {
    if (Array.isArray(source) && source.length > 0) {
      return source;
    }
  }
  return [];
}

function hasAnyProfessionalLink(cv, profile, candidate) {
  const linkKeys = [
    "linkedin",
    "portfolio",
    "github",
    "twitter",
    "instagram",
    "website",
  ];
  const candidateObjects = [
    cv?.links,
    candidate?._cv?.links,
    profile?.links,
    candidate?.links,
  ].filter((obj) => obj && typeof obj === "object");

  for (const obj of candidateObjects) {
    if (linkKeys.some((key) => nonEmptyString(obj[key]))) {
      return true;
    }
  }

  return [
    profile?.linkedin_url,
    profile?.twitter_url,
    profile?.instagram_url,
    profile?.website,
    candidate?.linkedin_url,
    candidate?.linkedin,
    candidate?.github_url,
    candidate?.github,
    candidate?.portfolio_url,
    candidate?.portfolio,
  ].some(nonEmptyString);
}

export function getCvCompletionTier(percentage) {
  if (percentage >= 100) {
    return {
      key: "complete",
      label: "Complete CV",
      tone: "emerald",
      description: "Your CV is 100% complete and ready for recruiters.",
    };
  }
  if (percentage >= 75) {
    return {
      key: "strong",
      label: "Strong CV",
      tone: "emerald",
      description: "Great profile! Finish the remaining items to reach 100%.",
    };
  }
  if (percentage >= 45) {
    return {
      key: "growing",
      label: "Good Progress",
      tone: "amber",
      description: "Add more CV sections so employers can discover you faster.",
    };
  }
  if (percentage > 0) {
    return {
      key: "starter",
      label: "Needs Details",
      tone: "amber",
      description: "Complete your core CV sections to stand out to recruiters.",
    };
  }
  return {
    key: "empty",
    label: "Not Started",
    tone: "rose",
    description: "Start building your CV to unlock full visibility on Bejite.",
  };
}

/**
 * Compute an honest, deterministic 0–100% completion breakdown for a candidate's CV/resume.
 * Weights sum strictly to 100 across Bejite's real CV sections.
 *
 * @param {{
 *   profile?: Record<string, unknown> | null,
 *   cv?: Record<string, unknown> | null,
 *   jobType?: Record<string, unknown> | null,
 *   candidate?: Record<string, unknown> | null,
 * }} [input]
 */
export function calculateCvCompletion({
  profile = null,
  cv = null,
  jobType = null,
  candidate = null,
} = {}) {
  const effectiveCv = cv || candidate?._cv || null;
  const bioRow =
    unwrapBioRow(effectiveCv?.bio) || unwrapBioRow(candidate?.user_bio) || null;
  const effectiveJobType =
    jobType ||
    effectiveCv?.jobType ||
    effectiveCv?.job_type ||
    candidate?._cv?.jobType ||
    candidate?._cv?.job_type ||
    null;

  // 1. Profile Photo (10%)
  const photoCandidates = [
    bioRow?.profile_photo,
    bioRow?.profilePhoto,
    profile?.profile_photo,
    profile?.profilePhoto,
    profile?.image,
    candidate?.profile_photo,
    candidate?.profilePhoto,
    candidate?.image,
  ];
  const hasPhoto = photoCandidates.some(isRealProfilePhoto);

  // 2. Professional Bio / About (10%)
  const hasBioText = [
    bioRow?.bio,
    profile?.bio,
    profile?.summary,
    candidate?.bio,
    candidate?.summary,
  ].some(nonEmptyString);

  // 3. Personal & Contact Details (10% -> 5 fields x 2 pts each)
  const hasPhone = [
    bioRow?.phone,
    profile?.phone,
    profile?.phone_number,
    candidate?.phone,
    candidate?.phone_number,
  ].some(nonEmptyString);
  const hasGender = [
    bioRow?.gender,
    profile?.gender,
    candidate?.gender,
  ].some(nonEmptyString);
  const hasMaritalStatus = [
    bioRow?.marital_status,
    bioRow?.maritalStatus,
    profile?.marital_status,
    profile?.maritalStatus,
    candidate?.marital_status,
  ].some(nonEmptyString);
  const hasCountry = [
    bioRow?.country,
    profile?.country,
    candidate?.country,
    candidate?.preferred_country,
  ].some(nonEmptyString);
  const hasCity = [
    bioRow?.city,
    profile?.city,
    candidate?.city,
    !hasCountry ? profile?.location || candidate?.location : null,
  ].some(nonEmptyString);

  const personalChecks = [
    hasPhone,
    hasGender,
    hasMaritalStatus,
    hasCountry,
    hasCity,
  ];
  const personalFilled = personalChecks.filter(Boolean).length;
  const personalPoints = personalFilled * 2;
  const personalComplete = personalFilled === personalChecks.length;

  // 4. Education (15%)
  const educationRows = resolveArrayEntries(
    effectiveCv?.education,
    candidate?.user_education,
    candidate?.education,
  );
  const hasEducation = educationRows.length > 0;

  // 5. Skills (15%)
  const skillItems = normalizeProfileSkills(
    resolveProfileSkillSource({ cv: effectiveCv, candidate }),
  );
  const hasSkills = skillItems.length > 0;

  // 6. Work History (15%)
  const workRows = resolveArrayEntries(
    effectiveCv?.workHistory,
    effectiveCv?.work_history,
    candidate?.user_work_history,
    candidate?.work_history,
  );
  const hasWorkHistory = workRows.length > 0;

  // 7. Certificates & Awards (10%)
  const certRows = resolveArrayEntries(
    effectiveCv?.certificates,
    candidate?.user_certificates,
    candidate?.certifications,
  );
  const hasCertificates = certRows.length > 0;

  // 8. Professional Links (5%)
  const hasLinks = hasAnyProfessionalLink(effectiveCv, profile, candidate);

  // 9. Job Preferences (10% -> 5 fields x 2 pts each)
  const hasTargetRole = [
    effectiveJobType?.job_title,
    effectiveJobType?.jobTitle,
    profile?.job_title,
    profile?.title,
    candidate?.job_title,
    candidate?.title,
  ].some(nonEmptyString);
  const hasIndustryOrLevel = [
    effectiveJobType?.industry_sector,
    effectiveJobType?.industry,
    effectiveJobType?.job_level,
    effectiveJobType?.jobLevel,
    profile?.industry_sector,
    profile?.industry,
    candidate?.industry_sector,
    candidate?.industry,
  ].some(nonEmptyString);
  const hasPreferredLocation = [
    effectiveJobType?.preferred_country,
    effectiveJobType?.preferredCountry,
    effectiveJobType?.preferred_state,
    effectiveJobType?.preferredState,
    candidate?.preferred_country,
    candidate?.preferred_state,
  ].some(nonEmptyString);
  const hasWorkArrangement = [
    effectiveJobType?.work_type,
    effectiveJobType?.workType,
    effectiveJobType?.remote_preference,
    effectiveJobType?.remotePreference,
    candidate?.work_type,
    candidate?.remote_preference,
  ].some(nonEmptyString);
  const hasCompensationOrAvailability = [
    effectiveJobType?.expected_salary,
    effectiveJobType?.salary_expectation,
    effectiveJobType?.availability,
    candidate?.salary_expectation,
    candidate?.expected_salary,
    candidate?.availability,
  ].some(nonEmptyString);

  const prefChecks = [
    hasTargetRole,
    hasIndustryOrLevel,
    hasPreferredLocation,
    hasWorkArrangement,
    hasCompensationOrAvailability,
  ];
  const prefFilled = prefChecks.filter(Boolean).length;
  const prefPoints = prefFilled * 2;
  const prefComplete = prefFilled === prefChecks.length;

  const sections = [
    {
      key: "photo",
      label: "Profile Photo",
      weight: 10,
      earned: hasPhoto ? 10 : 0,
      completed: hasPhoto,
      editPath: "/edit-profile/bio",
      createPath: "/bio",
      hint: "Upload a clear professional photo",
    },
    {
      key: "about",
      label: "About & Bio Summary",
      weight: 10,
      earned: hasBioText ? 10 : 0,
      completed: hasBioText,
      editPath: "/edit-profile/bio",
      createPath: "/bio",
      hint: "Write a short summary of your experience",
    },
    {
      key: "personal",
      label: "Personal & Contact Details",
      weight: 10,
      earned: personalPoints,
      completed: personalComplete,
      editPath: "/edit-profile/bio",
      createPath: "/bio",
      hint: `${personalFilled}/5 details completed`,
    },
    {
      key: "education",
      label: "Education",
      weight: 15,
      earned: hasEducation ? 15 : 0,
      completed: hasEducation,
      editPath: "/edit-profile/education",
      createPath: "/education",
      hint: "Add your academic background",
    },
    {
      key: "skills",
      label: "Skills",
      weight: 15,
      earned: hasSkills ? 15 : 0,
      completed: hasSkills,
      editPath: "/edit-profile/skills",
      createPath: "/skills",
      hint: "List your top professional skills",
    },
    {
      key: "workHistory",
      label: "Work History",
      weight: 15,
      earned: hasWorkHistory ? 15 : 0,
      completed: hasWorkHistory,
      editPath: "/edit-profile/work-history",
      createPath: "/work-history",
      hint: "Showcase your work experience",
    },
    {
      key: "certificates",
      label: "Certificates & Awards",
      weight: 10,
      earned: hasCertificates ? 10 : 0,
      completed: hasCertificates,
      editPath: "/edit-profile/certificate",
      createPath: "/certificate",
      hint: "Upload certifications or awards",
    },
    {
      key: "links",
      label: "Professional Links",
      weight: 5,
      earned: hasLinks ? 5 : 0,
      completed: hasLinks,
      editPath: "/edit-profile/links",
      createPath: "/links",
      hint: "Add LinkedIn, portfolio, or social links",
    },
    {
      key: "jobPreferences",
      label: "Job Preferences",
      weight: 10,
      earned: prefPoints,
      completed: prefComplete,
      editPath: "/edit-profile/job-type",
      createPath: "/job-type",
      hint: `${prefFilled}/5 preferences set`,
    },
  ];

  const totalWeight = sections.reduce((sum, item) => sum + item.weight, 0);
  const earnedPoints = sections.reduce((sum, item) => sum + item.earned, 0);
  const percentage = Math.max(
    0,
    Math.min(100, Math.round((earnedPoints / totalWeight) * 100)),
  );
  const completedCount = sections.filter((item) => item.completed).length;
  const missingSections = sections.filter((item) => !item.completed);
  const nextRecommendation =
    missingSections
      .slice()
      .sort((a, b) => b.weight - b.earned - (a.weight - a.earned))[0] || null;

  return {
    percentage,
    completedCount,
    totalCount: sections.length,
    sections,
    missingSections,
    nextRecommendation,
    tier: getCvCompletionTier(percentage),
  };
}
