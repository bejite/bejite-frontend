import { test, expect } from "@playwright/test";

const CURRENT_USER = {
  id: "usr-js-1",
  firstName: "Ada",
  lastName: "Okafor",
  email: "ada@example.com",
  role: "jobseeker",
  mode: "active_jobseeker",
  profileCompleted: true,
};

const RECRUITER_USER = {
  id: "corp-rec-1",
  firstName: "Tunde",
  lastName: "Bello",
  full_name: "PayGrid Systems",
  company_name: "PayGrid Systems",
  companyName: "PayGrid Systems",
  email: "talent@paygrid.example.com",
  role: "recruiter",
  mode: "corporate",
  isCorporate: true,
  sector: "Fintech",
  employee_count: "51-200",
  company_age: "0-4",
  company_type: "Private Limited (Ltd / LLC)",
  profileCompleted: true,
};

const COMPANIES = [
  {
    id: "comp-fintech-1",
    firstName: "PayGrid",
    lastName: "Systems",
    companyName: "PayGrid Systems",
    jobTitle: "Talent Lead",
    role: "recruiter",
    mode: "corporate",
    isCorporate: true,
    sector: "Fintech",
    employee_count: "51-200",
    company_age: "0-4",
    city: "Lagos",
    country: "Nigeria",
  },
  {
    id: "comp-health-1",
    firstName: "MedPulse",
    lastName: "Clinics",
    companyName: "MedPulse Clinics",
    jobTitle: "HR Director",
    role: "recruiter",
    mode: "corporate",
    isCorporate: true,
    sector: "Healthcare",
    employee_count: "201-500",
    company_age: "5-10",
    city: "Abuja",
    country: "Nigeria",
  },
];

function isApiRequest(route) {
  const req = route.request();
  const type = req.resourceType();
  const url = req.url();
  if (type !== "xhr" && type !== "fetch") return false;
  return !url.startsWith("http://localhost:5175/");
}

test.describe("Corporate profile layers, targeted pitches & inbox discussions", () => {
  test("corporate onboarding collects sector, employees & company age and renders them on profile", async ({
    page,
  }) => {
    let savedCompanyPayload = null;
    const savedRecruiter = {
      id: "corp-rec-1",
      firstName: "Tunde",
      lastName: "Bello",
      email: "talent@paygrid.example.com",
      role: "recruiter",
      mode: "corporate",
      isCorporate: true,
      profileCompleted: false,
      company_name: "",
    };

    await page.addInitScript((user) => {
      localStorage.setItem("accessToken", "corp-token");
      localStorage.setItem("authToken", "corp-token");
      localStorage.setItem("user", JSON.stringify(user));
    }, savedRecruiter);

    await page.route("**/*", async (route) => {
      if (!isApiRequest(route)) {
        await route.continue();
        return;
      }

      const url = route.request().url();
      const method = route.request().method();

      if (url.includes("/auth/me")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, user: savedRecruiter }),
        });
        return;
      }

      if (
        url.includes("/auth/user/profile/company-details") &&
        method === "PUT"
      ) {
        savedCompanyPayload = route.request().postDataJSON();
        Object.assign(savedRecruiter, savedCompanyPayload, {
          company_name: savedCompanyPayload.company_name,
          companyName: savedCompanyPayload.company_name,
          profileCompleted: true,
        });
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            user: savedRecruiter,
          }),
        });
        return;
      }

      if (url.includes("/auth/user/profile/full") || url.includes("/auth/user/profile")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            user: {
              ...RECRUITER_USER,
              ...(savedCompanyPayload || {}),
            },
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: [] }),
      });
    });

    await page.goto("/corporate/company-details");

    await page
      .getByPlaceholder("Enter your registered company name")
      .fill("PayGrid Systems");

    // Sector (RecruiterSelect searchable)
    await page.getByText("Select or type your company sector").click();
    await page.getByRole("option", { name: "Fintech", exact: true }).click();

    // Number of Employees
    await page.getByText("Select company size").click();
    await page.getByRole("option", { name: /51-200/i }).click();

    // Age of Company (0-4)
    await page.getByText("Select years in operation").click();
    await page.getByRole("option", { name: /0-4 years/i }).click();

    // Organization type
    await page.getByText("Select organization structure").click();
    await page
      .getByRole("option", { name: /Private Limited/i })
      .first()
      .click();

    await page.getByRole("button", { name: "Next" }).click();

    await expect.poll(() => savedCompanyPayload).not.toBeNull();
    expect(savedCompanyPayload.company_name).toBe("PayGrid Systems");
    expect(savedCompanyPayload.sector).toBe("Fintech");
    expect(savedCompanyPayload.employee_count).toBe("51-200");
    expect(savedCompanyPayload.company_age).toBe("0-4");

    await page.waitForURL(/\/corporate\/location/);

    // Verify corporate profile page renders Sector, Employees & Company Age
    await page.goto("/profile");
    await expect(page.getByText("Company Overview")).toBeVisible();
    await expect(page.getByText("Fintech").first()).toBeVisible();
    await expect(page.getByText("51-200 employees").first()).toBeVisible();
    await expect(page.getByText("0-4 years").first()).toBeVisible();
  });

  test("creating a targeted pitch by sector & specific company, notifying creator inbox on pitch click, and opening chat discussion", async ({
    page,
  }) => {
    let createdPitchPayload = null;
    let ctaRecorded = false;
    let conversationStartedWith = null;
    const sentMessages = [];

    const existingPitch = {
      id: "pitch-existing-1",
      pitchType: "skill",
      headline: "Senior React & Fintech Systems Engineer",
      description: "Building resilient payment UIs across West Africa.",
      category: "Talents",
      skills: ["React", "TypeScript", "Payments"],
      targetSectors: ["Fintech"],
      industries: ["Fintech"],
      targetCompanyIds: ["comp-fintech-1"],
      targetCompanies: [
        {
          id: "comp-fintech-1",
          name: "PayGrid Systems",
          sector: "Fintech",
        },
      ],
      cta: "Hire Me",
      likes: 4,
      shares: 1,
      ctaCount: 0,
      videoUrl: "https://example.com/pitch.mp4",
      creator: {
        id: "creator-99",
        name: "Chidi Nwosu",
        role: "Frontend Architect",
        location: "Lagos",
        availability: "Open to work",
        sector: "Fintech",
      },
    };

    const messagesThread = [
      {
        id: "msg-init-1",
        conversation_id: "conv-pitch-99",
        sender_id: CURRENT_USER.id,
        first_name: CURRENT_USER.firstName,
        last_name: CURRENT_USER.lastName,
        content:
          '[Pitch Inquiry: Hire Me] "Senior React & Fintech Systems Engineer"\nHi Chidi Nwosu, I clicked "Hire Me" on your Pitch and would like to continue the discussion here in your inbox.\nPitch link: http://localhost:5175/v/pitch-existing-1',
        created_at: new Date().toISOString(),
      },
    ];

    await page.addInitScript((user) => {
      localStorage.setItem("accessToken", "js-token");
      localStorage.setItem("authToken", "js-token");
      localStorage.setItem("user", JSON.stringify(user));
    }, CURRENT_USER);

    await page.route("**/*", async (route) => {
      if (!isApiRequest(route)) {
        await route.continue();
        return;
      }

      const url = route.request().url();
      const method = route.request().method();

      if (url.includes("/auth/me")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, user: CURRENT_USER }),
        });
        return;
      }

      if (url.includes("/auth/signup/discover-recruiters")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, users: COMPANIES, recruiters: COMPANIES }),
        });
        return;
      }

      if (url.includes("/api/pitches/upload-media") && method === "POST") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            url: "https://example.com/uploaded-pitch.mp4",
            thumbnailUrl: null,
          }),
        });
        return;
      }

      if (url.includes("/api/pitches/feed")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            pitches: [existingPitch],
            nextCursor: null,
          }),
        });
        return;
      }

      if (url.includes("/api/pitches/pitch-existing-1/cta") && method === "POST") {
        ctaRecorded = true;
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            ctaCount: 1,
            counted: true,
          }),
        });
        return;
      }

      if (url.includes("/api/pitches/pitch-existing-1") && method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, pitch: existingPitch }),
        });
        return;
      }

      if (url.endsWith("/api/pitches") && method === "POST") {
        createdPitchPayload = route.request().postDataJSON();
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            pitch: {
              id: "pitch-created-2",
              ...createdPitchPayload,
              creator: { id: CURRENT_USER.id, name: "Ada Okafor" },
            },
          }),
        });
        return;
      }

      if (url.includes("/conversations/start") && method === "POST") {
        const body = route.request().postDataJSON();
        conversationStartedWith = body?.other_user_id;
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            conversation: {
              id: "conv-pitch-99",
              other_user: {
                id: "creator-99",
                firstName: "Chidi",
                lastName: "Nwosu",
              },
            },
          }),
        });
        return;
      }

      if (url.includes("/conversations") && method === "GET") {
        const isSingle = url.includes("/conversations/conv-pitch-99");
        const convObj = {
          id: "conv-pitch-99",
          other_user: {
            id: "creator-99",
            firstName: "Chidi",
            lastName: "Nwosu",
          },
          lastMessage: messagesThread[messagesThread.length - 1]?.content || "",
          unreadCount: 0,
        };
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify(
            isSingle
              ? { success: true, conversation: convObj }
              : { success: true, conversations: [convObj], hasMore: false }
          ),
        });
        return;
      }

      if (url.includes("/messages/unread/count")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, count: 1 }),
        });
        return;
      }

      if (url.includes("/messages/conv-pitch-99") && method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            messages: [...messagesThread].reverse(),
          }),
        });
        return;
      }

      if (url.endsWith("/messages") && method === "POST") {
        const body = route.request().postDataJSON();
        sentMessages.push(body);
        const createdMsg = {
          id: `msg-${sentMessages.length + 10}`,
          conversation_id: body.conversation_id,
          sender_id: CURRENT_USER.id,
          first_name: CURRENT_USER.firstName,
          last_name: CURRENT_USER.lastName,
          content: body.content,
          created_at: new Date().toISOString(),
        };
        messagesThread.push(createdMsg);
        await route.fulfill({
          status: 201,
          contentType: "application/json",
          body: JSON.stringify({ success: true, message: createdMsg }),
        });
        return;
      }

      if (url.includes("/api/notifications/unread-count")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, unread_count: 1 }),
        });
        return;
      }

      if (url.includes("/api/notifications") && method === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            unread_count: 1,
            data: [
              {
                id: "notif-pitch-1",
                type: "pitch_cta",
                entity_type: "pitch",
                entity_id: "pitch-existing-1",
                title: "New Pitch Interest",
                message: 'Someone clicked "Hire Me" on your Pitch.',
                is_read: false,
                created_at: new Date().toISOString(),
                data: {
                  pitchId: "pitch-existing-1",
                  conversationId: "conv-pitch-99",
                  senderId: "creator-99",
                },
              },
            ],
            pagination: { page: 1, pages: 1, total: 1 },
          }),
        });
        return;
      }

      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ success: true, data: [] }),
      });
    });

    // 1. Open /pitch and verify targeted info & inbox trigger on click
    await page.goto("/pitch");
    await expect(
      page.getByText("Senior React & Fintech Systems Engineer")
    ).toBeVisible();
    await expect(page.getByText("Targeted to 1 company")).toBeVisible();

    // 2. Test Create Pitch targeted audience step (sector -> company selection)
    await page.getByRole("button", { name: "Create Pitch" }).click();
    // Step 1 -> 2
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    // Step 2: upload mock video file
    await page
      .locator('input[type="file"]')
      .setInputFiles({
        name: "demo.mp4",
        mimeType: "video/mp4",
        buffer: Buffer.from("fake-mp4-content"),
      });
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    // Step 3: fill details
    await page
      .getByPlaceholder(/Senior UI\/UX Designer/i)
      .fill("Fullstack Fintech Lead");
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    // Step 4: select sector Fintech -> MedPulse hidden, PayGrid visible -> select PayGrid Systems
    await page.getByRole("button", { name: "Fintech", exact: true }).click();
    await expect(page.getByText("PayGrid Systems").first()).toBeVisible();
    await expect(page.getByText("MedPulse Clinics")).toHaveCount(0);
    await page.getByRole("button", { name: /PayGrid Systems/i }).click();
    await expect(page.getByText("1 selected")).toBeVisible();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    // Step 5: CTA -> select Hire Me & continue
    await page
      .getByText(
        "Best for freelancers, contractors, and designers seeking direct job offers"
      )
      .click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
    // Step 6: Review & Publish
    await expect(page.getByText("@ PayGrid Systems")).toBeVisible();
    await page.getByRole("button", { name: /Publish Pitch/i }).click();

    await expect.poll(() => createdPitchPayload).not.toBeNull();
    expect(createdPitchPayload.targetSectors).toContain("Fintech");
    expect(createdPitchPayload.targetCompanyIds).toContain("comp-fintech-1");

    // Close success modal back to discover feed
    await page.getByRole("button", { name: "View Pitch in Feed" }).click();

    // 3. Open someone else's pitch & click CTA button -> notifies creator's Inbox via /conversations/start + /messages
    await page.goto("/pitch?id=pitch-existing-1");
    await expect(
      page.getByText("Senior React & Fintech Systems Engineer")
    ).toBeVisible();
    await page.getByRole("button", { name: "Hire Me" }).first().click();
    await expect.poll(() => ctaRecorded).toBe(true);
    await expect.poll(() => conversationStartedWith).toBe("creator-99");
    await expect.poll(() => sentMessages.length).toBeGreaterThan(0);
    expect(sentMessages[0].content).toContain("[Pitch Inquiry: Hire Me]");
    expect(sentMessages[0].content).toContain("/v/pitch-existing-1");

    // 4. Click "Continue Discussion in Inbox" -> opens /chats at that conversation with Pitch banner
    await page
      .getByRole("button", { name: "Continue Discussion in Inbox" })
      .click();
    await page.waitForURL(/\/chats\?conversation=conv-pitch-99/);
    await expect(
      page.getByRole("main").getByText("Pitch Discussion")
    ).toBeVisible();
    await expect(
      page.getByRole("main").getByText("View Pitch").first()
    ).toBeVisible();

    // 5. Clicking a pitch notification on /notifications deep-links directly into /chats inbox thread
    await page.goto("/notifications");
    await expect(page.getByText("New Pitch Interest")).toBeVisible();
    await page.getByText("New Pitch Interest").click();
    await page.waitForURL(/\/chats\?conversation=conv-pitch-99/);
  });
});
