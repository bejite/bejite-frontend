import { test, expect } from "@playwright/test";

const OFFICIAL_CATEGORIES = [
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

test.describe("Skills category select-only dropdown", () => {
  test("prevents typing custom categories, ignores remote category suggestions, and cleans invalid legacy categories", async ({
    page,
  }) => {
    const mockUser = {
      id: "cand-77",
      firstName: "Emmanuel",
      lastName: "Nwakwue",
      email: "emmanuel@example.com",
      role: "jobseeker",
      mode: "active_jobseeker",
      verified: true,
      isEmailVerified: true,
    };

    let categorySuggestionApiCalled = false;
    let putPayload = null;
    let postPayload = null;

    await page.addInitScript((user) => {
      localStorage.setItem("accessToken", "e2e-skill-token");
      localStorage.setItem("authToken", "e2e-skill-token");
      localStorage.setItem("user", JSON.stringify(user));
    }, mockUser);

    // Catch-all for background API calls (LIFO order in Playwright)
    await page.route("**/api/**", async (route) => {
      const type = route.request().resourceType();
      if (type !== "xhr" && type !== "fetch") {
        await route.continue();
        return;
      }
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: [] }),
      });
    });

    await page.route("**/auth/me", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, user: mockUser }),
      });
    });

    // Ensure remote category suggestions are NEVER requested (even if backend still had garbage entries)
    await page.route("**/api/cv-builder/suggestions/skills/category**", async (route) => {
      categorySuggestionApiCalled = true;
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: [
            "Administrative skill",
            "Administration",
            "Social media management,content creator and digital marketing",
            "Communication",
            "gssh",
          ],
        }),
      });
    });

    // Return existing CV snapshot including one valid skill ("Mid-Level") and one legacy typed-in skill ("Frontend")
    await page.route("**/api/cv-builder/complete/cand-77", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            bio: { city: "Lagos", country: "Nigeria" },
            education: [],
            workHistory: [],
            certificates: [],
            links: null,
            skills: [
              {
                id: 11,
                skill_sector: "VueJS",
                category: "Frontend",
                experience: "3",
              },
              {
                id: 12,
                skill_sector: "Data Analysis",
                category: "Mid-Level",
                experience: "4",
              },
            ],
          },
        }),
      });
    });

    await page.route("**/api/cv-builder/skills/cand-77/11", async (route) => {
      if (route.request().method() === "PUT") {
        putPayload = route.request().postDataJSON();
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, data: putPayload }),
        });
        return;
      }
      await route.continue();
    });

    await page.route("**/api/cv-builder/skills/", async (route) => {
      if (route.request().method() === "POST") {
        postPayload = route.request().postDataJSON();
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            data: { id: 99, ...postPayload },
          }),
        });
        return;
      }
      await route.continue();
    });

    await page.goto("/edit-profile/skills");

    await expect(
      page.getByText(/Highlight what you're great at/i),
    ).toBeVisible({ timeout: 35_000 });

    // 1. Category field must be a select-only combobox with NO <input> inside
    const categoryContainer = page.locator("#skill-category-select");
    await expect(categoryContainer).toBeVisible();
    await expect(categoryContainer.locator("input")).toHaveCount(0);

    // 2. Open the Category dropdown and assert ONLY the 9 official categories are listed
    await categoryContainer.getByRole("combobox").click();
    const options = page.getByRole("option");
    await expect(options).toHaveCount(OFFICIAL_CATEGORIES.length);
    for (const label of OFFICIAL_CATEGORIES) {
      await expect(page.getByRole("option", { name: label, exact: true })).toBeVisible();
    }
    await expect(page.getByText("Administrative skill")).toHaveCount(0);
    await expect(page.getByText("Administration")).toHaveCount(0);
    await expect(
      page.getByText("Social media management,content creator and digital marketing"),
    ).toHaveCount(0);
    await expect(page.getByText("Communication")).toHaveCount(0);
    await expect(page.getByText("Not Available")).toHaveCount(0);

    // Select "Senior" for a new skill
    await page.getByRole("option", { name: "Senior", exact: true }).click();

    // 3. Verify legacy typed-in invalid category ("Frontend") is stripped from saved VueJS card
    await expect(page.getByText("VueJS")).toBeVisible();
    await expect(page.getByText("Frontend", { exact: true })).toHaveCount(0);
    await expect(page.getByText("Data Analysis")).toBeVisible();
    await expect(page.getByText("Mid-Level", { exact: true })).toBeVisible();

    // Fix VueJS's missing category using the inline select-only dropdown
    const legacyFixSelect = page.locator("#skill-item-category-0");
    await expect(legacyFixSelect).toBeVisible();
    await legacyFixSelect.getByRole("combobox").click();
    await page.getByRole("option", { name: "Junior", exact: true }).click();
    await expect.poll(() => putPayload?.category).toBe("Junior");

    // 4. Add a new skill using the selected official category "Senior"
    await page.getByPlaceholder("Enter or select skill name").fill("React");
    await page.getByPlaceholder("Enter or select years of experience").fill("5");
    await page.getByRole("button", { name: /ADD MORE/i }).click();

    await expect.poll(() => postPayload?.category).toBe("Senior");
    expect(postPayload.skillSector).toBe("React");
    expect(categorySuggestionApiCalled).toBe(false);
  });
});
