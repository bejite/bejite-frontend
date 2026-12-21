export function buildCandidateSearchParams(
  searchCriteria = {},
  page = 1,
  limit = 10,
  { matchMode = "strict" } = {},
) {
  const queryParams = new URLSearchParams();

  const appendIfPresent = (paramName, rawValue) => {
    const value = String(rawValue ?? "").trim();
    if (value) {
      queryParams.append(paramName, value);
    }
  };

  appendIfPresent("title", searchCriteria.jobInput);
  appendIfPresent("industry", searchCriteria.industryInput);
  appendIfPresent("job_level", searchCriteria.jobLevelInput);
  appendIfPresent("preferred_country", searchCriteria.countryInput);
  appendIfPresent("preferred_state", searchCriteria.stateInput);
  appendIfPresent("country_of_origin", searchCriteria.originCountryInput);
  appendIfPresent("state_of_origin", searchCriteria.originStateInput);
  appendIfPresent("work_type", searchCriteria.workTypeInput);
  appendIfPresent("salary_min", searchCriteria.salaryInput);
  appendIfPresent("currency", searchCriteria.currencyInput);
  appendIfPresent("remote_preference", searchCriteria.remoteInput);
  appendIfPresent("availability", searchCriteria.availabilityInput);
  appendIfPresent("rate", searchCriteria.rateInput);
  appendIfPresent("education_level", searchCriteria.educationInput);
  appendIfPresent("skills", searchCriteria.skillInput);
  appendIfPresent("tribe", searchCriteria.tribeInput);
  appendIfPresent("age", searchCriteria.ageInput);
  appendIfPresent("gender", searchCriteria.genderInput);
  appendIfPresent("marital_status", searchCriteria.maritalInput);

  queryParams.append("page", String(page));
  queryParams.append("limit", String(limit));
  if (matchMode === "suggestion") {
    queryParams.append("match_mode", "suggestion");
  }

  return queryParams;
}
