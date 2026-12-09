import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { calculateCvCompletion } from "./cvCompletion.js";

describe("calculateCvCompletion", () => {
  it("returns 0% for an empty candidate profile", () => {
    const result = calculateCvCompletion({});
    assert.equal(result.percentage, 0);
    assert.equal(result.completedCount, 0);
    assert.equal(result.totalCount, 9);
    assert.equal(result.tier.key, "empty");
    assert.equal(result.missingSections.length, 9);
  });

  it("ignores default placeholder avatar paths when scoring profile photo", () => {
    const result = calculateCvCompletion({
      profile: {
        profile_photo: "/assets/images/photo_placeholder.png",
      },
    });
    const photoSection = result.sections.find((s) => s.key === "photo");
    assert.equal(photoSection?.completed, false);
    assert.equal(photoSection?.earned, 0);
    assert.equal(result.percentage, 0);
  });

  it("computes accurate partial completion percentages", () => {
    const result = calculateCvCompletion({
      profile: {
        profile_photo: "https://cdn.bejite.com/photos/user-1.jpg",
        bio: "Frontend engineer with 4+ years of React experience.",
        job_title: "Frontend Developer",
      },
      cv: {
        bio: {
          phone: "+2348012345678",
          gender: "male",
          country: "Nigeria",
        },
        skills: [{ id: 1, skill_sector: "React", category: "Senior", experience: "4" }],
        education: [],
        workHistory: [],
        certificates: [],
        links: null,
      },
    });

    // Photo (10) + About (10) + Personal (3/5 -> 6) + Skills (15) + JobPrefs (1/5 -> 2) = 43%
    assert.equal(result.percentage, 43);
    assert.equal(result.tier.key, "starter");
    assert.equal(result.nextRecommendation?.key, "education");
  });

  it("returns 100% when all CV sections and job preferences are populated", () => {
    const result = calculateCvCompletion({
      profile: {
        profile_photo: "uploads/profiles/emmanuel.png",
        bio: "Full-stack engineer.",
      },
      cv: {
        bio: {
          phone: "+2348012345678",
          gender: "male",
          marital_status: "single",
          country: "Nigeria",
          city: "Lagos",
          bio: "Full-stack engineer.",
        },
        education: [{ id: 1, degree: "B.Sc", institution_name: "UNILAG" }],
        skills: [{ id: 1, skill_sector: "JavaScript", category: "Senior", experience: "5" }],
        workHistory: [{ id: 1, job_title: "Engineer", company_name: "Bejite" }],
        certificates: [{ id: 1, cert_name: "AWS Certified", issuer: "AWS" }],
        links: { linkedin: "https://linkedin.com/in/emmanuel" },
      },
      jobType: {
        job_title: "Frontend Developer",
        industry_sector: "Technology",
        preferred_country: "Nigeria",
        work_type: "Full-time",
        expected_salary: "500000",
        availability: "Immediately",
      },
    });

    assert.equal(result.percentage, 100);
    assert.equal(result.completedCount, 9);
    assert.equal(result.missingSections.length, 0);
    assert.equal(result.nextRecommendation, null);
    assert.equal(result.tier.key, "complete");
  });

  it("supports legacy ASE candidate payloads cleanly", () => {
    const result = calculateCvCompletion({
      candidate: {
        profile_photo: "https://cdn.bejite.com/a.jpg",
        bio: "Experienced designer",
        phone: "+2348099999999",
        country: "Nigeria",
        city: "Abuja",
        title: "Product Designer",
        work_type: "Remote",
        availability: "Immediately",
        education: [{ degree: "B.A." }],
        skills: ["Figma", "UX Research"],
        work_history: [{ title: "Lead Designer" }],
        certifications: ["Google UX"],
        linkedin: "https://linkedin.com/in/designer",
      },
    });

    // Photo 10 + About 10 + Personal (phone+country+city = 6) + Edu 15 + Skills 15 + Work 15 + Cert 10 + Links 5 + Prefs (title+work_type+availability = 6) = 92%
    assert.equal(result.percentage, 92);
    assert.equal(result.tier.key, "strong");
  });
});
