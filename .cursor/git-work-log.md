# Git Work Log

## 2026-12-05 21:34 (WAT) — Redesign public info pages, add CV percentage counter, and route signup to news feed

- **Repo**: `bejite-frontend` (branch: `dev.emma`)
- **Summary**: Upgraded the UI of Bejite's public informational pages (Privacy Policy, About / How to Use Bejite, Security Advice, and shared corporate footer), introduced a live candidate CV/Resume completion percentage counter across profiles, CV builder steps, and recruiter candidate views, and updated signup completion flows to take new users straight to `/news-feed`.
- **Changed**: `src/components/publicPages/*`, `src/pages/misc/{PrivacyPolicy,About,SecurityAdvice,Teams}.jsx`, `src/components/Hyperlinks.jsx`, `src/utils/cvCompletion.js`, `src/utils/cvCompletion.test.js`, `src/components/cv/CvCompletionCard.jsx`, `src/pages/Profile.jsx`, `src/components/ResumeLayout.jsx`, `src/components/layout/onboardingLayout.jsx`, `src/pages/jobseekerSignup/cvBuilder/*`, `src/components/candidate-search-page/{UserMainProfileCard,UserProfilePanel}.jsx`, `src/pages/jobseekerSignup/JobConnection.jsx`, `src/pages/EmployerOpt.jsx`, `src/pages/SignUp.jsx`, `src/pages/jobseekerSignup/SaveProgress.jsx`, `src/pages/{individual,corporate}/InReview.jsx`, `src/components/ProtectedRoute.jsx`, `e2e/*`, `playwright.config.js`.
- **Conventional type** (for next commit): `feat` + scope `ux`

### Proposed Commit Message

```
feat(ux): redesign public info pages, add cv completion counter, and redirect signup to news feed

We wanted Bejite's public legal and help pages to feel as polished as the
rest of the product, give jobseekers a clear way to track how complete
their CV is, and drop newly registered users straight into the news feed
instead of forcing them through extra onboarding screens first.

- Rebuilt Privacy Policy, About / How to Use Bejite, and Security Advice
  using shared editorial hero, sticky table-of-contents, structured card,
  callout, and corporate footer components matching Bejite's green brand.
- Added a real 0–100% CV/Resume completion calculator and progress counter
  (circular ring, progress bar, section checklist, and inline badges) on
  candidate profiles, all seven CV builder/edit steps, and recruiter
  candidate search views.
- Updated jobseeker and employer signup completion paths (plus instant
  token signup and post-review screens) to land directly on /news-feed,
  and added unit and Playwright end-to-end coverage.
```

---
