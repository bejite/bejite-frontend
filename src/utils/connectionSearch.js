import { normalizeProfileSkillLabels } from "./profileSkills.js";
import { filterAdminUsersFromSearch } from "./filterAdminUsers.js";

export const EMPTY_CONNECTION_FILTERS = Object.freeze({
  jobTitle: "",
  state: "",
  school: "",
  skill: "",
});

export const POPULAR_JOB_TITLE_SUGGESTIONS = [
  "Frontend Developer",
  "Backend Developer",
  "Full Stack Developer",
  "Software Engineer",
  "Growth Marketer",
  "Digital Marketer",
  "Marketing Manager",
  "Product Manager",
  "Product Designer",
  "UX/UI Designer",
  "Graphic Designer",
  "Data Analyst",
  "Data Scientist",
  "Mobile Developer",
  "DevOps Engineer",
  "Project Manager",
  "Business Analyst",
  "Sales Representative",
  "Business Development Manager",
  "Customer Service Representative",
  "Human Resources Specialist",
  "Accountant",
  "Financial Analyst",
  "Operations Manager",
  "Content Writer",
  "IT Support Specialist",
  "Mechanical Engineer",
  "Civil Engineer",
  "Nurse",
  "Teacher",
];

export const POPULAR_LOCATION_SUGGESTIONS = [
  "Lagos",
  "Abuja",
  "Rivers",
  "Port Harcourt",
  "Oyo",
  "Ibadan",
  "Ogun",
  "Kano",
  "Enugu",
  "Anambra",
  "Kaduna",
  "Delta",
  "Edo",
  "Akwa Ibom",
  "Cross River",
  "Kwara",
  "Osun",
  "Ondo",
  "Imo",
  "Abia",
  "Plateau",
  "Benue",
  "Ekiti",
  "London",
  "Toronto",
  "New York",
  "Accra",
  "Nairobi",
  "Johannesburg",
  "Dubai",
];

export const POPULAR_SCHOOL_SUGGESTIONS = [
  "University of Lagos",
  "University of Ibadan",
  "Covenant University",
  "Obafemi Awolowo University",
  "University of Nigeria, Nsukka",
  "Ahmadu Bello University",
  "University of Benin",
  "University of Ilorin",
  "Lagos State University",
  "Federal University of Technology, Akure",
  "Babcock University",
  "University of Port Harcourt",
  "Nnamdi Azikiwe University",
  "Yaba College of Technology",
  "University of Oxford",
  "University of Cambridge",
  "Imperial College London",
  "University of Toronto",
  "Stanford University",
  "Harvard University",
  "Massachusetts Institute of Technology (MIT)",
];

const PLACEHOLDER_TEXT_VALUES = new Set([
  "not available",
  "n/a",
  "na",
  "none",
  "null",
  "undefined",
  "unknown",
  "professional",
  "-",
]);

const QUERY_STOP_WORDS = new Set([
  "in",
  "at",
  "from",
  "based",
  "near",
  "around",
  "the",
  "and",
  "or",
  "of",
  "with",
  "for",
  "who",
  "studied",
  "graduated",
  "graduate",
  "alumni",
  "living",
  "located",
]);

const SCHOOL_WORD_INDICATORS = new Set([
  "unilag",
  "uniben",
  "unilorin",
  "uniport",
  "unizik",
  "oau",
  "abu",
  "futa",
  "futo",
  "lasu",
  "unn",
  "ui",
  "covenant",
  "babcock",
  "yabatech",
  "mit",
  "harvard",
  "stanford",
  "oxford",
  "cambridge",
]);

const SCHOOL_SUBSTRING_INDICATORS = [
  "university",
  "polytechnic",
  "college",
  "institute",
  "school",
  "academy",
];

const KNOWN_LOCATION_KEYS = new Set([
  ...POPULAR_LOCATION_SUGGESTIONS.map((item) => item.toLowerCase()),
  "fct",
  "federal capital territory",
  "nigeria",
  "ghana",
  "kenya",
  "south africa",
  "united kingdom",
  "uk",
  "united states",
  "usa",
  "canada",
  "ikeja",
  "lekki",
  "victoria island",
  "yaba",
  "surulere",
  "gbagada",
  "wuse",
  "garki",
  "maitama",
  "abeokuta",
  "owerri",
  "uyo",
  "calabar",
  "benin city",
  "warri",
  "asaba",
  "akure",
  "ilorin",
  "jos",
  "awka",
  "onitsha",
  "aba",
  "umuahia",
  "zaria",
  "maiduguri",
  "sokoto",
  "bauchi",
  "gombe",
  "yola",
  "minna",
  "lokoja",
  "makurdi",
  "lafia",
  "osogbo",
  "ado-ekiti",
  "yenagoa",
  "abakaliki",
]);

const LOCATION_SYNONYM_GROUPS = [
  ["abuja", "fct", "federal capital territory"],
  ["rivers", "port harcourt", "ph"],
  ["oyo", "ibadan"],
  ["lagos", "ikeja", "lekki", "yaba", "surulere", "victoria island"],
  ["edo", "benin city"],
  ["ogun", "abeokuta"],
  ["akwa ibom", "uyo"],
  ["cross river", "calabar"],
  ["anambra", "awka", "onitsha"],
  ["imo", "owerri"],
  ["kwara", "ilorin"],
  ["ondo", "akure"],
  ["plateau", "jos"],
  ["uk", "united kingdom", "london"],
  ["usa", "united states", "us"],
];

const SCHOOL_SYNONYM_GROUPS = [
  ["unilag", "university of lagos"],
  ["ui", "university of ibadan"],
  ["oau", "obafemi awolowo university"],
  ["unn", "university of nigeria", "university of nigeria, nsukka"],
  ["uniben", "university of benin"],
  ["unilorin", "university of ilorin"],
  ["uniport", "university of port harcourt"],
  ["unizik", "nnamdi azikiwe university"],
  ["lasu", "lagos state university"],
  ["futa", "federal university of technology, akure"],
  ["futo", "federal university of technology, owerri"],
  ["abu", "ahmadu bello university"],
  ["yabatech", "yaba college of technology"],
  ["mit", "massachusetts institute of technology"],
];

function cleanText(value) {
  if (value === null || value === undefined) return "";
  const str = String(value).replace(/\s+/g, " ").trim();
  if (!str) return "";
  if (PLACEHOLDER_TEXT_VALUES.has(str.toLowerCase())) return "";
  return str;
}

function normalizeForMatch(value) {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[_/\\|]+/g, " ")
    .replace(/[.,;:!?()[\]{}'"-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function tokenize(value, { stripStopWords = false } = {}) {
  const normalized = normalizeForMatch(value);
  if (!normalized) return [];
  const rawTokens = normalized.split(" ").filter(Boolean);
  if (!stripStopWords) return rawTokens;
  return rawTokens.filter((token) => !QUERY_STOP_WORDS.has(token));
}

function looksLikeSchoolPhrase(phrase) {
  const lower = normalizeForMatch(phrase);
  if (!lower) return false;
  const words = lower.split(" ");
  if (words.some((word) => SCHOOL_WORD_INDICATORS.has(word))) {
    return true;
  }
  return SCHOOL_SUBSTRING_INDICATORS.some((indicator) =>
    lower.includes(indicator),
  );
}

function looksLikeLocationPhrase(phrase) {
  const lower = normalizeForMatch(phrase);
  if (!lower) return false;
  if (KNOWN_LOCATION_KEYS.has(lower)) return true;
  if (lower.endsWith(" state")) {
    const base = lower.replace(/\s+state$/, "").trim();
    if (KNOWN_LOCATION_KEYS.has(base)) return true;
  }
  return false;
}

function expandSynonyms(phrase, synonymGroups) {
  const normalized = normalizeForMatch(phrase);
  if (!normalized) return [];
  const candidates = new Set([normalized]);
  const words = normalized.split(" ");

  for (const group of synonymGroups) {
    const matched = group.some((entry) => {
      const normEntry = normalizeForMatch(entry);
      if (normEntry.length <= 3) {
        return words.includes(normEntry) || normalized === normEntry;
      }
      return normalized.includes(normEntry) || normEntry.includes(normalized);
    });
    if (matched) {
      for (const entry of group) {
        candidates.add(normalizeForMatch(entry));
      }
    }
  }
  return Array.from(candidates);
}

function corpusMatchesPhrase(corpus, phrase, synonymGroups = []) {
  const normalizedCorpus = normalizeForMatch(corpus);
  const normalizedPhrase = normalizeForMatch(phrase);
  if (!normalizedPhrase) return true;
  if (!normalizedCorpus) return false;

  if (normalizedCorpus.includes(normalizedPhrase)) return true;

  const phraseTokens = tokenize(normalizedPhrase, { stripStopWords: true });
  if (
    phraseTokens.length > 0 &&
    phraseTokens.every((token) => normalizedCorpus.includes(token))
  ) {
    return true;
  }

  if (synonymGroups.length > 0) {
    const expanded = expandSynonyms(normalizedPhrase, synonymGroups);
    const corpusWords = new Set(normalizedCorpus.split(" "));
    return expanded.some((variant) => {
      if (!variant) return false;
      if (variant.length <= 3) {
        return corpusWords.has(variant);
      }
      return normalizedCorpus.includes(variant);
    });
  }

  return false;
}

/**
 * Parse natural search phrases such as:
 * - "Frontend Developer in Lagos"
 * - "Growth Marketer from University of Lagos"
 * - "Product Designer at Covenant University in Ogun"
 * - "Frontend Developer, Lagos"
 */
export function parseConnectionSearchQuery(rawQuery = "") {
  const raw = String(rawQuery ?? "").replace(/\s+/g, " ").trim();
  if (!raw) {
    return {
      raw: "",
      normalized: "",
      cleanedKeywords: "",
      inferredLocation: "",
      inferredSchool: "",
      tokens: [],
      keywordTokens: [],
    };
  }

  let working = raw;
  let inferredLocation = "";
  let inferredSchool = "";

  // 1. Extract trailing location introduced by "based in", "located in", "living in", "in", "near", "around"
  const locationMatch = working.match(
    /\s+(?:based\s+in|located\s+in|living\s+in|in|near|around)\s+([^,]+)$/i,
  );
  if (locationMatch) {
    const candidateLoc = locationMatch[1].trim();
    const before = working.slice(0, locationMatch.index).trim();
    if (candidateLoc && before) {
      if (looksLikeSchoolPhrase(candidateLoc)) {
        inferredSchool = candidateLoc;
      } else {
        inferredLocation = candidateLoc;
      }
      working = before;
    }
  }

  // 2. Extract school introduced by "from", "at", "studied at", "graduated from", "alumni of"
  const schoolMatch = working.match(
    /\s+(?:graduated\s+from|studied\s+at|alumni\s+of|from|at)\s+(.+)$/i,
  );
  if (schoolMatch) {
    const candidateSegment = schoolMatch[1].trim();
    const before = working.slice(0, schoolMatch.index).trim();
    if (candidateSegment && before) {
      if (looksLikeSchoolPhrase(candidateSegment)) {
        inferredSchool = inferredSchool || candidateSegment;
        working = before;
      } else if (!inferredLocation && looksLikeLocationPhrase(candidateSegment)) {
        inferredLocation = candidateSegment;
        working = before;
      }
    }
  }

  // 3. Handle "Frontend Developer, Lagos" or "Growth Marketer - Abuja"
  //    Never split institution names like "University of Nigeria, Nsukka".
  if (!inferredLocation && !looksLikeSchoolPhrase(working)) {
    const sepMatch = working.match(/^(.+?)(?:\s*,\s*|\s+-\s+)([^,-]+)$/);
    if (sepMatch) {
      const left = sepMatch[1].trim();
      const right = sepMatch[2].trim();
      if (left && right && looksLikeLocationPhrase(right)) {
        inferredLocation = right;
        working = left;
      }
    }
  }

  const cleanedKeywords = working.trim();
  const keywordTokens = tokenize(cleanedKeywords, { stripStopWords: true });
  const tokens = tokenize(raw, { stripStopWords: true });

  return {
    raw,
    normalized: normalizeForMatch(raw),
    cleanedKeywords,
    inferredLocation,
    inferredSchool,
    tokens,
    keywordTokens,
  };
}

export function normalizeConnectionFilters(filters = {}) {
  return {
    jobTitle: String(filters?.jobTitle ?? "").trim(),
    state: String(filters?.state ?? "").trim(),
    school: String(filters?.school ?? "").trim(),
    skill: String(filters?.skill ?? "").trim(),
  };
}

export function countActiveStructuredFilters(filters = {}) {
  const normalized = normalizeConnectionFilters(filters);
  return Object.values(normalized).filter(Boolean).length;
}

export function hasActiveConnectionFilters(searchQuery = "", filters = {}) {
  if (String(searchQuery ?? "").trim().length > 0) return true;
  return countActiveStructuredFilters(filters) > 0;
}

/**
 * Extract a user array from any backend search/list response shape and strip admins.
 */
export function extractSearchUsersArray(payload) {
  if (!payload) return [];

  let list = [];
  if (Array.isArray(payload)) {
    list = payload;
  } else if (Array.isArray(payload.users)) {
    list = payload.users;
  } else if (Array.isArray(payload.data)) {
    list = payload.data;
  } else if (Array.isArray(payload.data?.users)) {
    list = payload.data.users;
  } else if (Array.isArray(payload.results)) {
    list = payload.results;
  } else if (Array.isArray(payload.connections)) {
    list = payload.connections.map((conn) =>
      conn?.user
        ? { ...conn.user, connectedAt: conn.connectedAt ?? conn.user.connectedAt }
        : conn,
    );
  }

  return filterAdminUsersFromSearch(list);
}

function extractName(raw) {
  const firstName = cleanText(raw?.firstName ?? raw?.first_name);
  const lastName = cleanText(raw?.lastName ?? raw?.last_name);
  const full = [firstName, lastName].filter(Boolean).join(" ").trim();
  if (full) return full;

  const direct = cleanText(raw?.name ?? raw?.fullName ?? raw?.full_name ?? raw?.nickname);
  if (direct) return direct;

  const email = String(raw?.email ?? "").trim();
  return email || "Unknown User";
}

function dedupeStrings(items) {
  const out = [];
  const seen = new Set();
  for (const item of items) {
    const cleaned = cleanText(item);
    if (!cleaned) continue;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(cleaned);
  }
  return out;
}

function extractEducationMetadata(raw, cvEducation = []) {
  const entries = [];
  if (Array.isArray(cvEducation)) entries.push(...cvEducation);
  if (Array.isArray(raw?.education)) entries.push(...raw.education);
  if (Array.isArray(raw?.educations)) entries.push(...raw.educations);
  if (Array.isArray(raw?.cv?.education)) entries.push(...raw.cv.education);

  const directSchools = [
    raw?.school,
    raw?.institution,
    raw?.institution_name,
    raw?.institutionName,
    raw?.university,
    raw?.college,
    typeof raw?.education === "string" ? raw.education : null,
  ];

  const entrySchools = entries.map(
    (edu) =>
      edu?.institution_name ??
      edu?.institutionName ??
      edu?.institution ??
      edu?.school ??
      edu?.school_name ??
      edu?.university ??
      (typeof edu === "string" ? edu : null),
  );

  const schools = dedupeStrings([...entrySchools, ...directSchools]);
  const degrees = dedupeStrings([
    raw?.degree,
    raw?.education_level,
    raw?.educationLevel,
    ...entries.map((edu) => edu?.degree ?? edu?.qualification ?? edu?.education_level),
  ]);
  const fields = dedupeStrings([
    raw?.field_of_study,
    raw?.fieldOfStudy,
    raw?.course,
    ...entries.map((edu) => edu?.field_of_study ?? edu?.fieldOfStudy ?? edu?.course),
  ]);

  const primarySchool = schools[0] || null;
  const primaryDegree = degrees[0] || null;
  const primaryField = fields[0] || null;

  let educationSummary = null;
  if (primarySchool && (primaryDegree || primaryField)) {
    const academic = [primaryDegree, primaryField].filter(Boolean).join(" ");
    educationSummary = `${academic} · ${primarySchool}`;
  } else if (primarySchool) {
    educationSummary = primarySchool;
  } else if (primaryDegree || primaryField) {
    educationSummary = [primaryDegree, primaryField].filter(Boolean).join(" in ");
  }

  return {
    school: primarySchool,
    schools,
    degrees,
    fieldOfStudy: primaryField,
    fieldsOfStudy: fields,
    educationSummary,
  };
}

function extractWorkMetadata(raw, cvWorkHistory = []) {
  const entries = [];
  if (Array.isArray(cvWorkHistory)) entries.push(...cvWorkHistory);
  if (Array.isArray(raw?.workHistory)) entries.push(...raw.workHistory);
  if (Array.isArray(raw?.work_history)) entries.push(...raw.work_history);
  if (Array.isArray(raw?.experience)) entries.push(...raw.experience);
  if (Array.isArray(raw?.cv?.workHistory)) entries.push(...raw.cv.workHistory);

  const workTitles = dedupeStrings(
    entries.map((item) => item?.job_title ?? item?.jobTitle ?? item?.title ?? item?.role),
  );
  const workCompanies = dedupeStrings(
    entries.map((item) => item?.company_name ?? item?.companyName ?? item?.company),
  );

  return { workTitles, workCompanies };
}

function buildLocationDisplay({ city, state, country, rawLocation }) {
  const parts = dedupeStrings([city, state, country]);
  if (parts.length > 0) {
    return parts.join(", ");
  }
  return cleanText(rawLocation) || null;
}

/**
 * Normalize any user / connection / follower / candidate object into a consistent
 * connection profile with rich searchable metadata (never fabricating dummy values).
 */
export function normalizeConnectionProfile(raw, extra = {}) {
  if (!raw || typeof raw !== "object") return null;

  const isCandidateRow = Boolean(
    extra.isCandidateRecord ||
      raw.user_id != null ||
      raw.userId != null ||
      raw.candidate_id != null ||
      raw.candidateId != null,
  );

  const userId =
    raw.user_id ?? raw.userId ?? raw.id ?? extra.userId ?? null;
  if (userId == null || userId === "") return null;

  const candidateId =
    raw.candidate_id ??
    raw.candidateId ??
    extra.candidateId ??
    (isCandidateRow && raw.id != null && String(raw.id) !== String(userId)
      ? raw.id
      : extra.isCandidateRecord && raw.id != null
        ? raw.id
        : null);

  const bioRow = Array.isArray(raw.user_bio)
    ? raw.user_bio[0]
    : raw.cv?.bio || raw.bio_data || raw.user_bio || null;

  const { workTitles, workCompanies } = extractWorkMetadata(raw, extra.cv?.workHistory);
  const education = extractEducationMetadata(raw, extra.cv?.education);

  const jobTitle =
    cleanText(
      raw.jobTitle ??
        raw.job_title ??
        raw.title ??
        raw.headline ??
        raw.position ??
        raw.currentRole ??
        raw.current_role ??
        bioRow?.job_title ??
        bioRow?.title ??
        bioRow?.headline ??
        workTitles[0],
    ) || null;

  const company =
    cleanText(
      raw.company_name ??
        raw.companyName ??
        raw.company ??
        raw.organization ??
        workCompanies[0],
    ) || null;

  const state =
    cleanText(
      raw.state ??
        raw.preferred_state ??
        raw.preferredState ??
        raw.state_of_origin ??
        raw.stateOfOrigin ??
        bioRow?.state,
    ) || null;
  const city = cleanText(raw.city ?? bioRow?.city) || null;
  const country =
    cleanText(
      raw.country ??
        raw.preferred_country ??
        raw.preferredCountry ??
        raw.country_of_origin ??
        bioRow?.country,
    ) || null;
  const rawLocation = cleanText(raw.location ?? bioRow?.location) || null;
  const location = buildLocationDisplay({ city, state, country, rawLocation });

  const skills = dedupeStrings([
    ...normalizeProfileSkillLabels(extra.cv?.skills),
    ...normalizeProfileSkillLabels(raw.cv?.skills),
    ...normalizeProfileSkillLabels(raw.user_skills),
    ...normalizeProfileSkillLabels(raw.skills),
  ]);

  const image =
    raw.profilePhoto ??
    raw.profile_photo ??
    raw.image ??
    raw.avatar ??
    bioRow?.profile_photo ??
    null;

  const firstName = raw.firstName ?? raw.first_name ?? null;
  const lastName = raw.lastName ?? raw.last_name ?? null;
  const name = extra.formatName
    ? extra.formatName(raw)
    : extractName(raw);

  const bioText =
    cleanText(
      typeof raw.bio === "string"
        ? raw.bio
        : bioRow?.bio ?? bioRow?.summary ?? raw.summary ?? raw.about,
    ) || null;

  return {
    id: userId,
    userId,
    candidateId,
    name,
    firstName,
    lastName,
    email: raw.email ?? null,
    username: raw.username ?? raw.nickname ?? null,
    image,
    profilePhoto: image,
    role: raw.role ?? extra.defaultRole ?? null,
    mode: raw.mode ?? null,
    isCorporate: Boolean(raw.isCorporate || raw.is_corporate),
    jobTitle,
    company,
    workTitles,
    state,
    city,
    country,
    location,
    preferredState: cleanText(raw.preferred_state ?? raw.preferredState) || null,
    preferredCountry: cleanText(raw.preferred_country ?? raw.preferredCountry) || null,
    stateOfOrigin: cleanText(raw.state_of_origin ?? raw.stateOfOrigin) || null,
    school: education.school,
    schools: education.schools,
    degrees: education.degrees,
    fieldOfStudy: education.fieldOfStudy,
    fieldsOfStudy: education.fieldsOfStudy,
    educationSummary: education.educationSummary,
    skills,
    bio: bioText,
    connectedAt: extra.connectedAt ?? raw.connectedAt ?? raw.followedAt ?? null,
    hasVerifiedBadge: Boolean(
      raw.hasVerifiedBadge || raw.has_verified_badge || raw.isVerified,
    ),
    isEnriched: Boolean(extra.isEnriched || raw.isEnriched),
  };
}

/**
 * Merge full profile / CV payload (from fetchFullUserProfile or /api/candidates)
 * into an existing normalized connection user without losing IDs or timestamps.
 */
export function mergeEnrichedProfile(baseUser, enrichedPayload) {
  if (!baseUser) return null;
  if (!enrichedPayload) return baseUser;

  const userObj = enrichedPayload.user || enrichedPayload;
  const cvObj = enrichedPayload.cv || null;

  const enriched = normalizeConnectionProfile(
    {
      ...baseUser,
      ...userObj,
      id: baseUser.id,
      user_id: baseUser.userId ?? baseUser.id,
      candidate_id:
        baseUser.candidateId ??
        enrichedPayload.candidateId ??
        userObj?.candidate_id ??
        userObj?.candidateId ??
        null,
    },
    {
      cv: cvObj,
      connectedAt: baseUser.connectedAt,
      isEnriched: true,
    },
  );

  if (!enriched) return baseUser;

  return {
    ...baseUser,
    ...enriched,
    id: baseUser.id,
    userId: baseUser.userId ?? baseUser.id,
    candidateId: enriched.candidateId ?? baseUser.candidateId ?? null,
    name: baseUser.name && baseUser.name !== "Unknown User" ? baseUser.name : enriched.name,
    image: enriched.image || baseUser.image,
    profilePhoto: enriched.profilePhoto || baseUser.profilePhoto,
    jobTitle: enriched.jobTitle || baseUser.jobTitle,
    company: enriched.company || baseUser.company,
    state: enriched.state || baseUser.state,
    city: enriched.city || baseUser.city,
    country: enriched.country || baseUser.country,
    location: enriched.location || baseUser.location,
    school: enriched.school || baseUser.school,
    schools: dedupeStrings([...(enriched.schools || []), ...(baseUser.schools || [])]),
    skills: dedupeStrings([...(enriched.skills || []), ...(baseUser.skills || [])]),
    workTitles: dedupeStrings([
      ...(enriched.workTitles || []),
      ...(baseUser.workTitles || []),
    ]),
    role: enriched.role || baseUser.role,
    connectedAt: baseUser.connectedAt ?? enriched.connectedAt,
    hasVerifiedBadge: Boolean(baseUser.hasVerifiedBadge || enriched.hasVerifiedBadge),
    isEnriched: true,
  };
}

function buildSearchCorpora(user) {
  const jobTitleCorpus = [
    user.jobTitle,
    ...(user.workTitles || []),
    user.company,
    ...(user.skills || []),
    user.bio,
  ]
    .filter(Boolean)
    .join(" ");

  const locationCorpus = [
    user.location,
    user.state,
    user.city,
    user.country,
    user.preferredState,
    user.preferredCountry,
    user.stateOfOrigin,
  ]
    .filter(Boolean)
    .join(" ");

  const schoolCorpus = [
    user.school,
    ...(user.schools || []),
    user.educationSummary,
    user.fieldOfStudy,
    ...(user.fieldsOfStudy || []),
    ...(user.degrees || []),
  ]
    .filter(Boolean)
    .join(" ");

  const skillCorpus = [
    ...(user.skills || []),
    user.jobTitle,
    ...(user.workTitles || []),
    user.bio,
  ]
    .filter(Boolean)
    .join(" ");

  const fullCorpus = [
    user.name,
    user.firstName,
    user.lastName,
    user.username,
    user.email,
    user.role,
    jobTitleCorpus,
    locationCorpus,
    schoolCorpus,
  ]
    .filter(Boolean)
    .join(" ");

  return {
    jobTitleCorpus,
    locationCorpus,
    schoolCorpus,
    skillCorpus,
    fullCorpus,
  };
}

/**
 * Multi-criteria matcher across name, job title, state/location, school/education,
 * skills, company, and natural phrases like "Frontend Developer in Lagos".
 */
export function matchesConnectionFilters(user, { query = "", filters = {} } = {}) {
  if (!user) return false;

  const normalizedFilters = normalizeConnectionFilters(filters);
  const parsed = parseConnectionSearchQuery(query);

  if (
    !parsed.raw &&
    !normalizedFilters.jobTitle &&
    !normalizedFilters.state &&
    !normalizedFilters.school &&
    !normalizedFilters.skill
  ) {
    return true;
  }

  const {
    jobTitleCorpus,
    locationCorpus,
    schoolCorpus,
    skillCorpus,
    fullCorpus,
  } = buildSearchCorpora(user);

  // 1. Explicit Job Title filter
  if (normalizedFilters.jobTitle) {
    if (!corpusMatchesPhrase(jobTitleCorpus, normalizedFilters.jobTitle)) {
      return false;
    }
  }

  // 2. Explicit State / Location filter
  if (normalizedFilters.state) {
    if (
      !corpusMatchesPhrase(
        locationCorpus,
        normalizedFilters.state,
        LOCATION_SYNONYM_GROUPS,
      )
    ) {
      return false;
    }
  }

  // 3. Explicit School / Institution filter
  if (normalizedFilters.school) {
    if (
      !corpusMatchesPhrase(
        schoolCorpus,
        normalizedFilters.school,
        SCHOOL_SYNONYM_GROUPS,
      )
    ) {
      return false;
    }
  }

  // 4. Explicit Skills / Keyword filter (supports comma-separated skills)
  if (normalizedFilters.skill) {
    const skillParts = normalizedFilters.skill
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const allSkillsMatch = skillParts.every((part) =>
      corpusMatchesPhrase(skillCorpus, part),
    );
    if (!allSkillsMatch) return false;
  }

  // 5. Natural phrase inferred location (e.g., "Frontend Developer in Lagos")
  if (parsed.inferredLocation) {
    if (
      !corpusMatchesPhrase(
        locationCorpus,
        parsed.inferredLocation,
        LOCATION_SYNONYM_GROUPS,
      )
    ) {
      return false;
    }
  }

  // 6. Natural phrase inferred school (e.g., "Growth Marketer from University of Lagos")
  if (parsed.inferredSchool) {
    if (
      !corpusMatchesPhrase(
        schoolCorpus,
        parsed.inferredSchool,
        SCHOOL_SYNONYM_GROUPS,
      )
    ) {
      return false;
    }
  }

  // 7. Remaining keyword tokens across full profile corpus (including synonym matching)
  if (parsed.keywordTokens.length > 0) {
    const normFull = normalizeForMatch(fullCorpus);
    const matchesAllTokens = parsed.keywordTokens.every((token) => {
      if (normFull.includes(token)) return true;
      // Allow school/location abbreviations in standalone queries like "UNILAG" or "FCT"
      if (corpusMatchesPhrase(schoolCorpus, token, SCHOOL_SYNONYM_GROUPS)) {
        return true;
      }
      if (corpusMatchesPhrase(locationCorpus, token, LOCATION_SYNONYM_GROUPS)) {
        return true;
      }
      return false;
    });

    if (!matchesAllTokens) return false;
  }

  return true;
}

/**
 * Build query params for /api/connections, /api/follows/followers, and /api/connections/search.
 */
export function buildConnectionSearchParams({
  query = "",
  filters = {},
  page,
  limit,
  offset,
} = {}) {
  const parsed = parseConnectionSearchQuery(query);
  const normalizedFilters = normalizeConnectionFilters(filters);

  const effectiveJobTitle = normalizedFilters.jobTitle;
  const effectiveState = normalizedFilters.state || parsed.inferredLocation;
  const effectiveSchool = normalizedFilters.school || parsed.inferredSchool;
  const effectiveSkill = normalizedFilters.skill;

  const combinedQuery =
    parsed.raw ||
    [effectiveJobTitle, effectiveState, effectiveSchool, effectiveSkill]
      .filter(Boolean)
      .join(" ")
      .trim();

  const params = {};
  if (page != null) params.page = page;
  if (limit != null) params.limit = limit;
  if (offset != null) params.offset = offset;
  if (combinedQuery) params.q = combinedQuery;
  if (effectiveJobTitle) {
    params.jobTitle = effectiveJobTitle;
    params.title = effectiveJobTitle;
  }
  if (effectiveState) {
    params.state = effectiveState;
    params.location = effectiveState;
  }
  if (effectiveSchool) {
    params.school = effectiveSchool;
    params.institution = effectiveSchool;
  }
  if (effectiveSkill) {
    params.skills = effectiveSkill;
  }

  return params;
}

/**
 * Build query params for GET /api/candidates/search (fuzzy candidate discovery).
 */
export function buildCandidateDiscoveryParams({
  query = "",
  filters = {},
  page = 1,
  limit = 20,
} = {}) {
  const parsed = parseConnectionSearchQuery(query);
  const normalizedFilters = normalizeConnectionFilters(filters);

  const location = normalizedFilters.state || parsed.inferredLocation;
  const school = normalizedFilters.school || parsed.inferredSchool;
  const jobTitle = normalizedFilters.jobTitle;
  const skills = normalizedFilters.skill;

  const qParts = [];
  if (parsed.cleanedKeywords) qParts.push(parsed.cleanedKeywords);
  if (jobTitle && !normalizeForMatch(parsed.cleanedKeywords).includes(normalizeForMatch(jobTitle))) {
    qParts.push(jobTitle);
  }
  if (school) qParts.push(school);

  const q = qParts.join(" ").trim();
  const params = { page, limit };
  if (q) params.q = q;
  if (location) params.location = location;
  if (skills) params.skills = skills;

  return params;
}

/**
 * Merge and deduplicate connection/discovery profiles by canonical userId,
 * preserving whichever record carries richer metadata.
 */
export function mergeUniqueConnectionProfiles(lists = []) {
  const byId = new Map();

  for (const list of lists) {
    if (!Array.isArray(list)) continue;
    for (const item of list) {
      if (!item || item.id == null || item.id === "") continue;
      const key = String(item.id);
      const existing = byId.get(key);
      if (!existing) {
        byId.set(key, item);
      } else {
        byId.set(key, mergeEnrichedProfile(existing, { user: item }));
      }
    }
  }

  return Array.from(byId.values());
}
