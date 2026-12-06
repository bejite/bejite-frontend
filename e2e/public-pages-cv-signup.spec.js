import { test, expect } from "@playwright/test";

test.describe("Public editorial pages, CV counter, and signup -> news-feed", () => {
  test("renders redesigned Privacy Policy, About (#how-to-use-bejite), and Security Advice pages cleanly", async ({
    page,
  }) => {
    await page.goto("/privacy-policy");
    await expect(
      page.getByRole("heading", { name: /Bejite Privacy Policy/i }),
    ).toBeVisible();
    await expect(page.getByText(/We Never Sell Your Data/i)).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Complaints and Enquiries/i }),
    ).toBeVisible();

    await page.goto("/about#how-to-use-bejite");
    await expect(
      page.getByRole("heading", {
        name: /How Bejite\.com Helps You Hire & Get Hired/i,
      }),
    ).toBeVisible();
    await page.getByRole("tab", { name: "For Employers" }).click();
    await expect(
      page.getByText(/Reach the Most Job Seekers Today/i),
    ).toBeVisible();
    await page.getByRole("tab", { name: "For Jobseekers" }).click();
    await expect(
      page.getByText(/Reach the Most Employers Today/i),
    ).toBeVisible();

    await page.goto("/security-advice");
    await expect(
      page.getByRole("heading", { name: /Bejite Security Advice/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Red Flags to Watch For/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: /Phishing vs\. Spoofing/i }),
    ).toBeVisible();
  });

  test("displays accurate candidate CV percentage counter on /profile", async ({
    page,
  }) => {
    const mockUser = {
      id: "cand-101",
      firstName: "Nwakwue",
      lastName: "Emmanuel",
      email: "emmanuel@example.com",
      role: "jobseeker",
      mode: "active_jobseeker",
      verified: true,
      isEmailVerified: true,
      profileCompleted: false,
      profile_photo: "https://cdn.bejite.com/avatar/emmanuel.jpg",
    };

    await page.addInitScript((user) => {
      localStorage.setItem("accessToken", "test-access-token");
      localStorage.setItem("authToken", "test-access-token");
      localStorage.setItem("user", JSON.stringify(user));
    }, mockUser);

    // Catch remaining background requests gracefully so page stays clean (registered first; Playwright matches LIFO)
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

    await page.route("**/api/users/cand-101/profile/full", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            user: {
              ...mockUser,
              job_title: "Frontend Developer",
              bio: "Software engineer with 4+ years experience in frontend and cloud.",
              connectionCount: 16,
            },
            cv: {
              bio: {
                phone: "+2348012345678",
                gender: "male",
                marital_status: "single",
                country: "Nigeria",
                city: "Lagos",
                bio: "Software engineer with 4+ years experience in frontend and cloud.",
                profile_photo: "https://cdn.bejite.com/avatar/emmanuel.jpg",
              },
              education: [
                {
                  id: 1,
                  degree: "B.Sc Computer Science",
                  institution_name: "University of Lagos",
                },
              ],
              skills: [
                {
                  id: 1,
                  skill_sector: "React",
                  category: "Senior",
                  experience: "4",
                },
              ],
              workHistory: [
                {
                  id: 1,
                  job_title: "Frontend Developer",
                  company_name: "Bejite",
                },
              ],
              certificates: [],
              links: { linkedin: "https://linkedin.com/in/emmanuel" },
            },
          },
        }),
      });
    });

    await page.route("**/api/cv-builder/job-type/cand-101", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: {
            job_title: "Frontend Developer",
            industry_sector: "Tech",
            preferred_country: "Nigeria",
            work_type: "Full-time",
            expected_salary: "500000",
            availability: "Immediately",
          },
        }),
      });
    });

    await page.goto("/profile");

    // Photo 10 + About 10 + Personal 10 + Edu 15 + Skills 15 + Work 15 + Links 5 + Prefs 10 = 90% (missing Certificates 10%)
    const card = page.getByTestId("cv-completion-card");
    await expect(card).toBeVisible({ timeout: 35_000 });
    await expect(card.getByText("90%").first()).toBeVisible();
    await expect(card.getByText("8 of 9 sections complete")).toBeVisible();
    await expect(page.getByTestId("cv-completion-pill")).toContainText("CV 90%");
  });

  test("redirects corporate employer selection to /corporate/basic-details", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem("accessToken", "signup-session-token");
      localStorage.setItem("authToken", "signup-session-token");
    });

    await page.route("**/auth/complete-signup", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          message: "Registration successful",
          accessToken: "completed-employer-token",
          user: {
            id: "emp-99",
            email: "employer@example.com",
            firstName: "Ada",
            lastName: "Okafor",
            role: "recruiter",
            mode: "corporate",
          },
        }),
      });
    });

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
        body: JSON.stringify({
          success: true,
          user: {
            id: "emp-99",
            email: "employer@example.com",
            firstName: "Ada",
            lastName: "Okafor",
            role: "recruiter",
            mode: "corporate",
            profileCompleted: false,
          },
        }),
      });
    });

    await page.goto(
      "/employer-option?email=employer%40example.com&role=recruiter",
    );
    await expect(page.getByText("As an Employer")).toBeVisible();
    await page.getByText("Corporate").click();

    await expect(page).toHaveURL(/\/corporate\/basic-details(?:\?|$)/);
    await expect(page.getByText("Basic Details").first()).toBeVisible({
      timeout: 35_000,
    });
  });

  test("redirects individual recruiter selection to /individual/basic-details", async ({
    page,
  }) => {
    await page.addInitScript(() => {
      localStorage.setItem("accessToken", "signup-session-token");
      localStorage.setItem("authToken", "signup-session-token");
    });

    await page.route("**/auth/complete-signup", async (route) => {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          message: "Registration successful",
          accessToken: "completed-individual-token",
          user: {
            id: "emp-100",
            email: "recruiter@example.com",
            firstName: "John",
            lastName: "Doe",
            role: "recruiter",
            mode: "individual",
          },
        }),
      });
    });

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
        body: JSON.stringify({
          success: true,
          user: {
            id: "emp-100",
            email: "recruiter@example.com",
            firstName: "John",
            lastName: "Doe",
            role: "recruiter",
            mode: "individual",
            profileCompleted: false,
          },
        }),
      });
    });

    await page.goto(
      "/employer-option?email=recruiter%40example.com&role=recruiter",
    );
    await expect(page.getByText("As an Employer")).toBeVisible();
    await page.getByText("Individual").click();

    await expect(page).toHaveURL(/\/individual\/basic-details(?:\?|$)/);
    await expect(page.getByText("Basic Details").first()).toBeVisible({
      timeout: 35_000,
    });
  });
});
