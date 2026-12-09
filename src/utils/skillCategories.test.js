import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  SKILL_CATEGORY_OPTIONS,
  categoryOptions,
  normalizeSkillCategory,
  isValidSkillCategory,
} from "../data/skillsData.js";
import { normalizeProfileSkills } from "./profileSkills.js";

describe("skill category whitelist & normalization", () => {
  it("exposes the exact 9 fixed skill categories without Not Available", () => {
    assert.deepEqual(SKILL_CATEGORY_OPTIONS, [
      "Internship",
      "Entry-Level",
      "Junior",
      "Mid-Level",
      "Senior",
      "Lead",
      "Manager",
      "Director",
      "Executive (C-Level)",
    ]);
    assert.deepEqual(categoryOptions, SKILL_CATEGORY_OPTIONS);
    assert.equal(categoryOptions.includes("Not Available"), false);
  });

  it("canonicalizes valid categories and legacy spelling variants", () => {
    assert.equal(normalizeSkillCategory("Mid-Level"), "Mid-Level");
    assert.equal(normalizeSkillCategory("mid-level"), "Mid-Level");
    assert.equal(normalizeSkillCategory("Entry Level"), "Entry-Level");
    assert.equal(normalizeSkillCategory("Senior"), "Senior");
    assert.equal(normalizeSkillCategory("intern"), "Internship");
    assert.equal(
      normalizeSkillCategory("executive (c-level)"),
      "Executive (C-Level)",
    );
    assert.equal(isValidSkillCategory("Junior"), true);
  });

  it("rejects previously typed custom categories that do not belong in the list", () => {
    const invalidCategories = [
      "Administrative skill",
      "Administration",
      "Social media management,content creator and digital marketing",
      "Communication",
      "Frontend",
      "gssh",
      "Not Available",
      "",
      null,
      undefined,
    ];

    for (const bad of invalidCategories) {
      assert.equal(normalizeSkillCategory(bad), null, `Expected "${bad}" to be rejected`);
      assert.equal(isValidSkillCategory(bad), false);
    }
  });

  it("strips invalid typed categories when normalizing profile skills while preserving valid ones", () => {
    const normalized = normalizeProfileSkills([
      { id: 1, skill_sector: "VueJS", category: "Frontend", experience: "3" },
      { id: 2, skill_sector: "Data Analysis", category: "Mid-level", experience: "4" },
      {
        id: 3,
        skill_sector: "Copywriting",
        category: "Social media management,content creator and digital marketing",
        experience: "2",
      },
    ]);

    assert.equal(normalized.length, 3);
    assert.equal(normalized[0].name, "VueJS");
    assert.equal(normalized[0].category, null);
    assert.equal(normalized[1].name, "Data Analysis");
    assert.equal(normalized[1].category, "Mid-Level");
    assert.equal(normalized[2].name, "Copywriting");
    assert.equal(normalized[2].category, null);
  });
});
