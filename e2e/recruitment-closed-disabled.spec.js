import { test, expect } from "@playwright/test";

const RECRUITER = {
  id: "rec-1",
  firstName: "Kelechi",
  lastName: "Nwosu",
  email: "kelechi@example.com",
  role: "recruiter",
  mode: "corporate",
  isCorporate: true,
  profileCompleted: true,
};

const CLOSED_JOB = {
  id: 1193,
  title: "senior developer",
  roles: "frontend",
  industry: "Engineering",
  status: "closed",
  dbStatus: "closed",
  applications: 1,
  postedAt: "2026-08-14T10:00:00.000Z",
};

const OPEN_JOB = {
  id: 1194,
  title: "backend engineer",
  roles: "backend",
  industry: "Engineering",
  status: "active",
  dbStatus: "open",
  applications: 0,
  postedAt: "2026-08-14T10:00:00.000Z",
};

const STAGES = [
  {
    id: "stg-1",
    name: "Screening",
    description: "Initial check",
    interviewer: "Recruiter",
    durationMins: 30,
    duration: "30 mins",
    count: 1,
    sortOrder: 0,
    status: "Active",
  },
  {
    id: "stg-2",
    name: "Tech Interview",
    description: "Coding round",
    interviewer: "Lead Eng",
    durationMins: 60,
    duration: "60 mins",
    count: 0,
    sortOrder: 1,
    status: "Not Started",
  },
];

const CANDIDATES = [
  {
    id: "app-1",
    candidateId: "cand-1",
    userId: "usr-cand-1",
    name: "Ada Okafor",
    email: "ada@example.com",
    phone: "+2348000000000",
    title: "Senior Frontend Engineer",
    status: "pending",
    pipelineStageId: "stg-1",
    pipelineStageName: "Screening",
    appliedAt: "2026-08-15T10:00:00.000Z",
    skills: ["React", "TypeScript"],
  },
];

function isApiRequest(route) {
  const req = route.request();
  const type = req.resourceType();
  const url = req.url();
  if (type !== "xhr" && type !== "fetch") return false;
  return !url.startsWith("http://localhost:5175/");
}

test.describe("Recruitment Management closed exercise controls", () => {
  test("disables all edit, close, pipeline, stage, and candidate mutation buttons when recruitment is closed", async ({
    page,
  }) => {
    await page.addInitScript((user) => {
      localStorage.setItem("accessToken", "recruiter-token");
      localStorage.setItem("authToken", "recruiter-token");
      localStorage.setItem("user", JSON.stringify(user));
      localStorage.setItem(`bejite_feature_tour_seen_v3_${user.id}`, "true");
      localStorage.setItem(`bejite_rm_list_tour_seen_v3_${user.id}`, "true");
      localStorage.setItem(`bejite_rm_detail_tour_seen_v3_${user.id}`, "true");
    }, RECRUITER);

    await page.route("**/*", async (route) => {
      if (!isApiRequest(route)) {
        await route.continue();
        return;
      }

      const url = route.request().url();

      if (url.includes("/auth/me")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({ success: true, user: RECRUITER }),
        });
        return;
      }

      if (url.includes("/ase/eligibility")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            recruitmentAllowed: true,
            canCreateRecruitmentExercise: true,
            recruitmentAccessType: "subscription",
          }),
        });
        return;
      }

      if (url.includes("/api/employer/dashboard")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            data: { jobs: [CLOSED_JOB, OPEN_JOB] },
          }),
        });
        return;
      }

      if (url.includes("/api/employer/jobs/1193/applications/app-1")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            data: {
              ...CANDIDATES[0],
              recruiterNotes: "Strong UI portfolio",
              evaluations: [],
              timeline: [],
            },
          }),
        });
        return;
      }

      if (url.includes("/api/employer/jobs/1193/applications")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            data: {
              job: CLOSED_JOB,
              applications: CANDIDATES,
              stats: { total: 1, pending: 1, reviewed: 0, shortlisted: 0, hired: 0, rejected: 0 },
            },
          }),
        });
        return;
      }

      if (url.includes("/api/employer/jobs/1193/pipeline")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            data: { job: CLOSED_JOB, stages: STAGES },
          }),
        });
        return;
      }

      if (url.includes("/api/employer/jobs/1194/applications")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            data: {
              job: OPEN_JOB,
              applications: [],
              stats: { total: 0, pending: 0, reviewed: 0, shortlisted: 0, hired: 0, rejected: 0 },
            },
          }),
        });
        return;
      }

      if (url.includes("/api/employer/jobs/1194/pipeline")) {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: JSON.stringify({
            success: true,
            data: { job: OPEN_JOB, stages: STAGES },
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

    await page.goto("/employer/recruitment-management/1193");

    await expect(page.getByRole("heading", { name: "senior developer" })).toBeVisible();
    await expect(page.getByText(/This recruitment exercise is closed/i)).toBeVisible();

    // Header mutation buttons disabled
    await expect(page.getByRole("button", { name: "Edit Recruitment" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Close Recruitment" })).toBeDisabled();

    // Pipeline Flow buttons disabled
    await expect(page.getByRole("button", { name: "Delete Screening" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Delete Tech Interview" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Add Stage" })).toBeDisabled();

    // Candidate Table mutation buttons & selection checkboxes disabled
    await expect(page.getByLabel("Select all candidates")).toBeDisabled();
    await expect(page.getByLabel("Select Ada Okafor")).toBeDisabled();
    await expect(page.getByRole("button", { name: "Feedback", exact: true })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Move", exact: true })).toBeDisabled();

    // Read-only View Profile opens modal with mutation actions disabled inside
    const viewProfileBtn = page.getByRole("button", { name: "View Profile" });
    await expect(viewProfileBtn).toBeEnabled();
    await viewProfileBtn.click();
    await expect(page.getByRole("button", { name: "Move to Next Stage" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Change Outcome" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Send Feedback" })).toBeDisabled();
    await page.getByRole("button", { name: "Close modal" }).click();

    // Stages tab buttons disabled
    await page.getByRole("button", { name: "Stages", exact: true }).click();
    await expect(page.getByRole("button", { name: "Add Stage" }).last()).toBeDisabled();
    await expect(page.getByRole("button", { name: "Move stage up" }).first()).toBeDisabled();
    await expect(page.getByRole("button", { name: "Move stage down" }).first()).toBeDisabled();
    await expect(page.getByRole("button", { name: "Edit", exact: true }).first()).toBeDisabled();
    await expect(page.getByRole("button", { name: "Delete", exact: true }).first()).toBeDisabled();

    // Open recruitment keeps buttons enabled
    await page.goto("/employer/recruitment-management/1194");
    await expect(page.getByRole("heading", { name: "backend engineer" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Edit Recruitment" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Close Recruitment" })).toBeEnabled();
    await expect(page.getByRole("button", { name: "Add Stage" })).toBeEnabled();
  });
});
