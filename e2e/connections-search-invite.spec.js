import { test, expect } from "@playwright/test";

const MOCK_PROFILES = {
  "u-ada": {
    user: {
      id: "u-ada",
      candidate_id: 402,
      firstName: "Ada",
      lastName: "Eze",
      email: "ada@example.com",
      role: "jobseeker",
      job_title: "Frontend Developer",
      city: "Ikeja",
      state: "Lagos",
      country: "Nigeria",
    },
    cv: {
      bio: { city: "Ikeja", state: "Lagos", country: "Nigeria" },
      education: [
        {
          institution_name: "University of Lagos",
          degree: "B.Sc",
          field_of_study: "Computer Science",
        },
      ],
      skills: [{ skill_sector: "React, TypeScript, Tailwind CSS" }],
      workHistory: [{ job_title: "Frontend Developer", company_name: "Paystack" }],
    },
  },
  "u-bola": {
    user: {
      id: "u-bola",
      candidate_id: 403,
      firstName: "Bola",
      lastName: "Adebayo",
      email: "bola@example.com",
      role: "jobseeker",
      job_title: "Frontend Developer",
      city: "Wuse",
      state: "Abuja",
      country: "Nigeria",
    },
    cv: {
      bio: { city: "Wuse", state: "Abuja", country: "Nigeria" },
      education: [
        {
          institution_name: "Ahmadu Bello University",
          degree: "B.Eng",
          field_of_study: "Software Engineering",
        },
      ],
      skills: [{ skill_sector: "Vue, JavaScript" }],
      workHistory: [{ job_title: "Frontend Developer", company_name: "Moniepoint" }],
    },
  },
  "u-tolu": {
    user: {
      id: "u-tolu",
      candidate_id: 404,
      firstName: "Tolu",
      lastName: "Balogun",
      email: "tolu@example.com",
      role: "jobseeker",
      job_title: "Growth Marketer",
      city: "Lekki",
      state: "Lagos",
      country: "Nigeria",
    },
    cv: {
      bio: { city: "Lekki", state: "Lagos", country: "Nigeria" },
      education: [
        {
          institution_name: "Covenant University",
          degree: "B.Sc",
          field_of_study: "Marketing",
        },
      ],
      skills: [{ skill_sector: "SEO, Paid Ads, Analytics" }],
      workHistory: [{ job_title: "Growth Marketer", company_name: "PiggyVest" }],
    },
  },
  "u-chidi": {
    user: {
      id: "u-chidi",
      firstName: "Chidi",
      lastName: "Okonkwo",
      email: "chidi@example.com",
      role: "recruiter",
      job_title: "Frontend Hiring Manager",
      state: "Lagos",
      country: "Nigeria",
    },
    cv: {
      bio: { state: "Lagos", country: "Nigeria" },
      education: [],
      skills: [],
      workHistory: [],
    },
  },
};

const BASIC_CONNECTIONS = [
  {
    connectedAt: "2026-10-01T10:00:00Z",
    user: {
      id: "u-ada",
      firstName: "Ada",
      lastName: "Eze",
      email: "ada@example.com",
      role: "jobseeker",
    },
  },
  {
    connectedAt: "2026-10-02T10:00:00Z",
    user: {
      id: "u-bola",
      firstName: "Bola",
      lastName: "Adebayo",
      email: "bola@example.com",
      role: "jobseeker",
    },
  },
  {
    connectedAt: "2026-10-03T10:00:00Z",
    user: {
      id: "u-tolu",
      firstName: "Tolu",
      lastName: "Balogun",
      email: "tolu@example.com",
      role: "jobseeker",
    },
  },
  {
    connectedAt: "2026-10-04T10:00:00Z",
    user: {
      id: "u-chidi",
      firstName: "Chidi",
      lastName: "Okonkwo",
      email: "chidi@example.com",
      role: "recruiter",
    },
  },
];

async function setupCommonMocks(
  page,
  currentUser,
  {
    hasSubscription = false,
    onInvitePayload = null,
    onConnectionsSearchCalled = null,
  } = {},
) {
  await page.addInitScript((user) => {
    localStorage.setItem("accessToken", "e2e-test-token");
    localStorage.setItem("authToken", "e2e-test-token");
    localStorage.setItem("user", JSON.stringify(user));
  }, currentUser);

  // Catch-all for background API calls (LIFO order in Playwright: register first)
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
      body: JSON.stringify({ success: true, user: currentUser }),
    });
  });

  // Full user profiles for CV metadata enrichment
  await page.route("**/api/users/*/profile/full", async (route) => {
    const url = route.request().url();
    const match = url.match(/\/api\/users\/([^/]+)\/profile\/full/);
    const userId = match ? match[1] : "";
    const found = MOCK_PROFILES[userId];
    if (found) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: found }),
      });
      return;
    }
    await route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ success: false }),
    });
  });

  // Connections endpoint: simulates backend that only matches by name/email (returns [] for title/state searches)
  await page.route("**/api/connections?**", async (route) => {
    const type = route.request().resourceType();
    if (type !== "xhr" && type !== "fetch") {
      await route.continue();
      return;
    }
    const url = new URL(route.request().url());
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const filtered = q
      ? BASIC_CONNECTIONS.filter((c) =>
          `${c.user.firstName} ${c.user.lastName} ${c.user.email}`
            .toLowerCase()
            .includes(q),
        )
      : BASIC_CONNECTIONS;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        connections: filtered,
        pagination: {
          page: 1,
          limit: 20,
          total: filtered.length,
          pages: 1,
        },
      }),
    });
  });

  // Followers endpoint (corporate recruiters)
  await page.route("**/api/follows/followers**", async (route) => {
    const type = route.request().resourceType();
    if (type !== "xhr" && type !== "fetch") {
      await route.continue();
      return;
    }
    const url = new URL(route.request().url());
    const q = (url.searchParams.get("q") || "").trim().toLowerCase();
    const followerUsers = BASIC_CONNECTIONS.filter(
      (c) => c.user.role === "jobseeker",
    ).map((c) => ({ ...c.user, followedAt: c.connectedAt }));
    const filtered = q
      ? followerUsers.filter((u) =>
          `${u.firstName} ${u.lastName}`.toLowerCase().includes(q),
        )
      : followerUsers;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        users: filtered,
        pagination: { page: 1, limit: 20, total: filtered.length, pages: 1 },
      }),
    });
  });

  await page.route("**/api/connections/requests/incoming**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        requests: [],
        pagination: { page: 1, limit: 20, total: 0, pages: 1 },
      }),
    });
  });

  await page.route("**/api/connections/requests/outgoing**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        requests: [],
        pagination: { page: 1, limit: 20, total: 0, pages: 1 },
      }),
    });
  });

  await page.route("**/api/connections/discover**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        users: [
          {
            id: "u-peer-1",
            firstName: "Ngozi",
            lastName: "Nwosu",
            role: "jobseeker",
            jobTitle: "Product Designer",
            state: "Lagos",
          },
        ],
      }),
    });
  });

  // Live API shape for /api/connections/search (`{ success: true, data: [...] }`)
  await page.route("**/api/connections/search**", async (route) => {
    if (onConnectionsSearchCalled) {
      onConnectionsSearchCalled(route.request().url());
    }
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: [],
        pagination: { page: 1, limit: 5, total: 0, pages: 0 },
        search: { query: "", filters: {} },
      }),
    });
  });

  // Candidate fuzzy search endpoint for People discovery
  await page.route("**/api/candidates/search**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: [
          {
            id: 901,
            user_id: "u-discover-growth",
            first_name: "Kemi",
            last_name: "Olawale",
            title: "Growth Marketer",
            preferred_state: "Lagos",
            preferred_country: "Nigeria",
            skills: ["Growth Hacking", "SEO"],
            education: [{ institution_name: "University of Ibadan" }],
            role: "jobseeker",
          },
        ],
      }),
    });
  });

  await page.route("**/api/follows/status/**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ isCorporate: false, isFollowing: false }),
    });
  });

  await page.route("**/api/connections/requests", async (route) => {
    if (route.request().method() === "POST") {
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({ success: true }),
      });
      return;
    }
    await route.continue();
  });

  // Subscription status + ASE eligibility
  await page.route("**/api/paystack/ase/status", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(
        hasSubscription
          ? {
              success: true,
              subscription: { plan_type: "premium", status: "active" },
            }
          : {
              success: true,
              subscription: null,
              freeQuota: { searchesRemaining: 2, exhausted: false },
            },
      ),
    });
  });

  await page.route("**/api/paystack/ase/eligibility**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(
        hasSubscription
          ? { eligible: true, accessType: "subscription", planType: "premium" }
          : { eligible: true, accessType: "free_trial" },
      ),
    });
  });

  await page.route("**/api/interview-invitations/employer**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ success: true, data: [] }),
    });
  });

  await page.route("**/api/employer/dashboard**", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        success: true,
        data: {
          jobs: [{ id: 77, title: "Frontend Developer", status: "active" }],
        },
      }),
    });
  });

  await page.route("**/api/interview-invitations", async (route) => {
    if (route.request().method() === "POST") {
      const payload = route.request().postDataJSON();
      if (onInvitePayload) onInvitePayload(payload);
      await route.fulfill({
        status: 201,
        contentType: "application/json",
        body: JSON.stringify({
          success: true,
          data: { id: 555, ...payload },
        }),
      });
      return;
    }
    await route.continue();
  });
}

test.describe("Connections multi-field search & recruiter gated interview invitations", () => {
  test("jobseeker searches connections by job title, state, and school, and discovers field peers on People tab", async ({
    page,
  }) => {
    await setupCommonMocks(page, {
      id: "u-jobseeker",
      firstName: "Emmanuel",
      lastName: "Nwakwue",
      email: "emmanuel@example.com",
      role: "jobseeker",
    });

    await page.goto("/connection");

    await expect(
      page.getByRole("heading", { name: /^Connections$/i }),
    ).toBeVisible({ timeout: 35_000 });
    await expect(page.getByText("Ada Eze")).toBeVisible();
    // Wait for background CV enrichment to display job title & school metadata
    await expect(page.getByText("University of Lagos")).toBeVisible();

    const searchInput = page.getByLabel(
      /Search connections by name, job title, state, school, or skill/i,
    );

    // 1. Natural phrase search: "Frontend Developer in Lagos"
    await searchInput.fill("Frontend Developer in Lagos");
    await expect(page.getByText("Ada Eze")).toBeVisible();
    await expect(page.getByText("Bola Adebayo")).toBeHidden();
    await expect(page.getByText("Tolu Balogun")).toBeHidden();

    // Jobseekers must NEVER see recruiter Invite for Interview button
    await expect(
      page.getByRole("button", { name: /Invite for Interview/i }),
    ).toHaveCount(0);

    // 2. Structured filter by School / Institution ("Covenant University")
    await searchInput.fill("");
    await page.getByRole("button", { name: /Filters/i }).click();
    await page.getByLabel(/School \/ Institution/i).fill("Covenant University");
    await expect(page.getByText("Tolu Balogun")).toBeVisible();
    await expect(page.getByText("Ada Eze")).toBeHidden();

    // 3. Switch to People tab and search "Growth Marketer" -> receives candidate discovery result
    await page.getByRole("button", { name: /Clear all filters/i }).click();
    await page.getByRole("button", { name: /^People/i }).click();
    await searchInput.fill("Growth Marketer");
    await expect(page.getByText("Kemi Olawale")).toBeVisible();
    await expect(page.getByText("University of Ibadan")).toBeVisible();
    await page.getByRole("button", { name: /^Connect$/i }).click();
    await expect(page.getByText(/Connection request sent/i)).toBeVisible();
  });

  test("unsubscribed recruiter can only invite searched connections and is gated by SubscriptionRequiredModal", async ({
    page,
  }) => {
    let inviteApiCalled = false;
    await setupCommonMocks(
      page,
      {
        id: "u-recruiter-free",
        firstName: "Kelechi",
        lastName: "Obi",
        email: "kelechi@example.com",
        role: "recruiter",
        mode: "individual",
      },
      {
        hasSubscription: false,
        onInvitePayload: () => {
          inviteApiCalled = true;
        },
      },
    );

    await page.goto("/connection");
    await expect(page.getByText("Ada Eze")).toBeVisible({ timeout: 35_000 });
    await expect(page.getByText("University of Lagos")).toBeVisible();

    // Before searching connections, NO Invite for Interview button is shown
    await expect(
      page.getByRole("button", { name: /Invite for Interview/i }),
    ).toHaveCount(0);

    // Searching on People tab (non-connections) must NOT allow direct interview invites
    await page.getByRole("button", { name: /^People/i }).click();
    const searchInput = page.getByLabel(
      /Search connections by name, job title, state, school, or skill/i,
    );
    await searchInput.fill("Growth Marketer");
    await expect(page.getByText("Kemi Olawale")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Invite for Interview/i }),
    ).toHaveCount(0);

    // Notice explains candidates must be searched in My Network once connected
    await expect(
      page.getByText(/To invite a candidate for an interview, search for them inside/i),
    ).toBeVisible();

    // Switch back to My Network and search connections
    await page.getByRole("button", { name: /^My Network$/i }).first().click();
    await searchInput.fill("Frontend Developer in Lagos");
    await expect(page.getByText("Ada Eze")).toBeVisible();

    const inviteBtn = page.getByRole("button", {
      name: /Invite for Interview/i,
    });
    await expect(inviteBtn).toHaveCount(1);
    await inviteBtn.click();

    // Must open Subscription Required modal and NOT call POST /api/interview-invitations
    await expect(
      page.getByRole("heading", { name: /Subscribe to Invite Candidates/i }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: /View Subscription Plans/i }),
    ).toBeVisible();
    expect(inviteApiCalled).toBe(false);
  });

  test("subscribed recruiter invites searched connection candidate (excluding recruiter peers) and submits invitation", async ({
    page,
  }) => {
    let sentPayload = null;
    await setupCommonMocks(
      page,
      {
        id: "u-recruiter-pro",
        firstName: "Ngozi",
        lastName: "Ade",
        email: "ngozi@example.com",
        role: "recruiter",
        mode: "individual",
      },
      {
        hasSubscription: true,
        onInvitePayload: (payload) => {
          sentPayload = payload;
        },
      },
    );

    await page.goto("/connection");
    await expect(page.getByText("Ada Eze")).toBeVisible({ timeout: 35_000 });
    await expect(page.getByText("University of Lagos")).toBeVisible();

    const searchInput = page.getByLabel(
      /Search connections by name, job title, state, school, or skill/i,
    );

    // Searching "Frontend" matches Ada (jobseeker), Bola (jobseeker), and Chidi (recruiter).
    // Only jobseekers (2) should show Invite for Interview — NOT recruiter peer Chidi!
    await searchInput.fill("Frontend");
    await expect(page.getByText("Ada Eze")).toBeVisible();
    await expect(page.getByText("Chidi Okonkwo")).toBeVisible();
    await expect(
      page.getByRole("button", { name: /Invite for Interview/i }),
    ).toHaveCount(2);

    // Narrow to Lagos -> only Ada Eze matches with 1 Invite button
    await searchInput.fill("Frontend Developer in Lagos");
    await expect(page.getByText("Ada Eze")).toBeVisible();
    await expect(page.getByText("Bola Adebayo")).toBeHidden();
    await page.getByRole("button", { name: /Invite for Interview/i }).click();

    // InterviewInviteModal opens for Ada Eze
    await expect(
      page.getByRole("heading", { name: /Send Interview Invite/i }),
    ).toBeVisible();
    await page.locator('input[name="interview_date"]').fill("2026-12-20");
    await page.locator('input[name="interview_time"]').fill("10:30");
    await page
      .locator('input[name="meeting_link"]')
      .fill("https://meet.google.com/abc-defg-hij");
    await page.getByRole("button", { name: /Send Invite/i }).click();

    await expect(
      page.getByText(/Interview invitation sent to Ada Eze/i),
    ).toBeVisible();
    expect(sentPayload).toBeTruthy();
    expect(sentPayload.candidate_id).toBe(402);
    await expect(page.getByRole("button", { name: /Re-invite/i })).toBeVisible();
  });

  test("corporate recruiter searches Followers by job title without calling /api/connections/search and invites candidate", async ({
    page,
  }) => {
    let connectionsSearchCalled = false;
    await setupCommonMocks(
      page,
      {
        id: "u-corp-recruiter",
        firstName: "Kelechi",
        lastName: "Corp",
        email: "hr@acme.com",
        role: "recruiter",
        mode: "corporate",
      },
      {
        hasSubscription: true,
        onConnectionsSearchCalled: () => {
          connectionsSearchCalled = true;
        },
      },
    );

    await page.goto("/connection");
    await expect(
      page.getByRole("heading", { name: /^Followers$/i }),
    ).toBeVisible({ timeout: 35_000 });
    await expect(page.getByText("Covenant University")).toBeVisible();

    const searchInput = page.getByLabel(
      /Search connections by name, job title, state, school, or skill/i,
    );
    await searchInput.fill("Growth Marketer");
    await expect(page.getByText("Tolu Balogun")).toBeVisible();
    await expect(page.getByText("Ada Eze")).toBeHidden();

    // Corporate followers view must NOT fire /api/connections/search
    expect(connectionsSearchCalled).toBe(false);

    await page.getByRole("button", { name: /Invite for Interview/i }).click();
    await expect(
      page.getByRole("heading", { name: /Send Interview Invite/i }),
    ).toBeVisible();
  });
});
