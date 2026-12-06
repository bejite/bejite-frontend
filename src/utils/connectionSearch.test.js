import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  parseConnectionSearchQuery,
  matchesConnectionFilters,
  normalizeConnectionProfile,
  mergeEnrichedProfile,
  extractSearchUsersArray,
  buildConnectionSearchParams,
  buildCandidateDiscoveryParams,
  hasActiveConnectionFilters,
  mergeUniqueConnectionProfiles,
} from "./connectionSearch.js";

describe("parseConnectionSearchQuery", () => {
  it("parses role + location natural phrases like 'Frontend Developer in Lagos'", () => {
    const parsed = parseConnectionSearchQuery("Frontend Developer in Lagos");
    assert.equal(parsed.cleanedKeywords, "Frontend Developer");
    assert.equal(parsed.inferredLocation, "Lagos");
    assert.equal(parsed.inferredSchool, "");
    assert.deepEqual(parsed.keywordTokens, ["frontend", "developer"]);
  });

  it("parses role + school natural phrases like 'Growth Marketer from University of Lagos'", () => {
    const parsed = parseConnectionSearchQuery(
      "Growth Marketer from University of Lagos",
    );
    assert.equal(parsed.cleanedKeywords, "Growth Marketer");
    assert.equal(parsed.inferredSchool, "University of Lagos");
    assert.equal(parsed.inferredLocation, "");
  });

  it("parses combined school and location phrases", () => {
    const parsed = parseConnectionSearchQuery(
      "Product Designer at Covenant University in Ogun",
    );
    assert.equal(parsed.cleanedKeywords, "Product Designer");
    assert.equal(parsed.inferredSchool, "Covenant University");
    assert.equal(parsed.inferredLocation, "Ogun");
  });

  it("supports comma-separated role and known state without splitting school names", () => {
    const roleLoc = parseConnectionSearchQuery("Frontend Developer, Abuja");
    assert.equal(roleLoc.cleanedKeywords, "Frontend Developer");
    assert.equal(roleLoc.inferredLocation, "Abuja");

    const schoolWithComma = parseConnectionSearchQuery(
      "University of Nigeria, Nsukka",
    );
    assert.equal(schoolWithComma.inferredLocation, "");
    assert.equal(
      schoolWithComma.cleanedKeywords,
      "University of Nigeria, Nsukka",
    );
  });
});

describe("extractSearchUsersArray", () => {
  it("extracts users from live API { success, data: [...] } shape and strips admins", () => {
    const payload = {
      success: true,
      data: [
        { id: "u1", firstName: "Ada", lastName: "Obi", role: "jobseeker" },
        {
          id: "adm",
          firstName: "Root",
          email: "super_admin@admin.bejite.local",
          role: "admin",
        },
      ],
      pagination: { page: 1, limit: 5, total: 2, pages: 1 },
    };

    const result = extractSearchUsersArray(payload);
    assert.equal(result.length, 1);
    assert.equal(result[0].id, "u1");
  });

  it("extracts users from legacy { users: [...] } shape", () => {
    const result = extractSearchUsersArray({
      users: [{ id: "u2", firstName: "Tunde", role: "jobseeker" }],
    });
    assert.equal(result.length, 1);
    assert.equal(result[0].id, "u2");
  });
});

describe("normalizeConnectionProfile & mergeEnrichedProfile", () => {
  it("normalizes candidate search records keeping canonical userId and candidateId", () => {
    const profile = normalizeConnectionProfile(
      {
        id: 42,
        user_id: "user-abc-123",
        first_name: "Chinedu",
        last_name: "Okafor",
        title: "Frontend Developer",
        preferred_state: "Lagos",
        preferred_country: "Nigeria",
        skills: ["React", "TypeScript"],
        education: [{ institution_name: "University of Lagos", degree: "B.Sc" }],
      },
      { isCandidateRecord: true },
    );

    assert.equal(profile.id, "user-abc-123");
    assert.equal(profile.userId, "user-abc-123");
    assert.equal(profile.candidateId, 42);
    assert.equal(profile.jobTitle, "Frontend Developer");
    assert.equal(profile.location, "Lagos, Nigeria");
    assert.equal(profile.school, "University of Lagos");
    assert.deepEqual(profile.skills, ["React", "TypeScript"]);
  });

  it("merges full CV profile into basic follower row without losing connection metadata", () => {
    const basic = normalizeConnectionProfile(
      {
        id: "user-9",
        firstName: "Femi",
        lastName: "Dare",
        role: "jobseeker",
      },
      { connectedAt: "2026-10-01T10:00:00Z" },
    );

    assert.equal(basic.jobTitle, null);

    const enriched = mergeEnrichedProfile(basic, {
      user: {
        id: "user-9",
        job_title: "Growth Marketer",
        city: "Ikeja",
        state: "Lagos",
        country: "Nigeria",
      },
      cv: {
        education: [
          {
            institution_name: "Covenant University",
            degree: "B.Sc",
            field_of_study: "Marketing",
          },
        ],
        skills: [{ skill_sector: "SEO, Paid Ads" }],
        workHistory: [{ job_title: "Growth Marketer", company_name: "Paystack" }],
      },
    });

    assert.equal(enriched.id, "user-9");
    assert.equal(enriched.connectedAt, "2026-10-01T10:00:00Z");
    assert.equal(enriched.jobTitle, "Growth Marketer");
    assert.equal(enriched.state, "Lagos");
    assert.equal(enriched.school, "Covenant University");
    assert.deepEqual(enriched.skills, ["SEO", "Paid Ads"]);
    assert.equal(enriched.isEnriched, true);
  });
});

describe("matchesConnectionFilters", () => {
  const sampleUsers = [
    normalizeConnectionProfile({
      id: "1",
      firstName: "Ada",
      lastName: "Eze",
      jobTitle: "Frontend Developer",
      state: "Lagos",
      country: "Nigeria",
      school: "University of Lagos",
      skills: ["React", "Tailwind CSS", "TypeScript"],
      role: "jobseeker",
    }),
    normalizeConnectionProfile({
      id: "2",
      firstName: "Bola",
      lastName: "Adebayo",
      jobTitle: "Frontend Developer",
      state: "Abuja",
      country: "Nigeria",
      school: "Ahmadu Bello University",
      skills: ["Vue", "JavaScript"],
      role: "jobseeker",
    }),
    normalizeConnectionProfile({
      id: "3",
      firstName: "Tolu",
      lastName: "Balogun",
      jobTitle: "Growth Marketer",
      state: "Lagos",
      country: "Nigeria",
      school: "Covenant University",
      skills: ["SEO", "Performance Marketing", "Google Analytics"],
      role: "jobseeker",
    }),
  ];

  it("matches 'Frontend Developer in Lagos' strictly to Lagos frontend developers", () => {
    const matches = sampleUsers.filter((u) =>
      matchesConnectionFilters(u, { query: "Frontend Developer in Lagos" }),
    );
    assert.deepEqual(
      matches.map((u) => u.id),
      ["1"],
    );
  });

  it("matches 'Growth Marketer' across job titles", () => {
    const matches = sampleUsers.filter((u) =>
      matchesConnectionFilters(u, { query: "Growth Marketer" }),
    );
    assert.deepEqual(
      matches.map((u) => u.id),
      ["3"],
    );
  });

  it("supports Nigerian university abbreviations like UNILAG and FCT for Abuja", () => {
    const unilag = sampleUsers.filter((u) =>
      matchesConnectionFilters(u, { filters: { school: "UNILAG" } }),
    );
    assert.deepEqual(
      unilag.map((u) => u.id),
      ["1"],
    );

    const fct = sampleUsers.filter((u) =>
      matchesConnectionFilters(u, { filters: { state: "FCT" } }),
    );
    assert.deepEqual(
      fct.map((u) => u.id),
      ["2"],
    );
  });

  it("combines structured filters (jobTitle + state + school + skill)", () => {
    const matches = sampleUsers.filter((u) =>
      matchesConnectionFilters(u, {
        filters: {
          jobTitle: "Frontend",
          state: "Lagos",
          school: "University of Lagos",
          skill: "React, TypeScript",
        },
      }),
    );
    assert.deepEqual(
      matches.map((u) => u.id),
      ["1"],
    );
  });
});

describe("buildConnectionSearchParams & buildCandidateDiscoveryParams", () => {
  it("builds structured backend parameters from natural query and filters", () => {
    const params = buildConnectionSearchParams({
      query: "Frontend Developer in Lagos",
      filters: { school: "University of Lagos", skill: "React" },
      page: 1,
      limit: 20,
    });

    assert.equal(params.q, "Frontend Developer in Lagos");
    assert.equal(params.state, "Lagos");
    assert.equal(params.location, "Lagos");
    assert.equal(params.school, "University of Lagos");
    assert.equal(params.skills, "React");

    const candParams = buildCandidateDiscoveryParams({
      query: "Frontend Developer in Lagos",
      filters: { school: "University of Lagos", skill: "React" },
    });
    assert.equal(candParams.q, "Frontend Developer University of Lagos");
    assert.equal(candParams.location, "Lagos");
    assert.equal(candParams.skills, "React");
  });

  it("detects active search or structured filters accurately", () => {
    assert.equal(hasActiveConnectionFilters("", {}), false);
    assert.equal(hasActiveConnectionFilters("  ", { state: "" }), false);
    assert.equal(hasActiveConnectionFilters("frontend", {}), true);
    assert.equal(hasActiveConnectionFilters("", { school: "UNILAG" }), true);
  });

  it("merges unique connection profiles keeping richer candidate metadata", () => {
    const basic = normalizeConnectionProfile({ id: "u1", firstName: "Ada", lastName: "Eze" });
    const rich = normalizeConnectionProfile(
      {
        id: 88,
        user_id: "u1",
        first_name: "Ada",
        last_name: "Eze",
        title: "Frontend Developer",
        preferred_state: "Lagos",
      },
      { isCandidateRecord: true },
    );

    const merged = mergeUniqueConnectionProfiles([[basic], [rich]]);
    assert.equal(merged.length, 1);
    assert.equal(merged[0].candidateId, 88);
    assert.equal(merged[0].jobTitle, "Frontend Developer");
    assert.equal(merged[0].state, "Lagos");
  });
});
