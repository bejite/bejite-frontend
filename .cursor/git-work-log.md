# Git Work Log

## 2026-12-14 09:35 (WAT) — Disable all mutation buttons when Recruitment Management exercise is closed

- **Repo**: `bejite-frontend` (branch: `dev.emma`)
- **Summary**: Updated Recruitment Management (`/employer/recruitment-management/:id`) so closed recruitment exercises detect `Closed` status reliably, display a read-only closed banner, lock drag-and-drop stage reordering, and disable all edit, close, pipeline stage, and candidate mutation buttons (including actions inside the candidate profile modal).
- **Changed**: `src/pages/employerDashboard/RecruitmentManagement.jsx`, `src/components/recruitment-management/{PipelineFlow,InterviewStagesList,CandidateListTable,CandidateProfileModal}.jsx`, `e2e/recruitment-closed-disabled.spec.js`, `playwright.config.js`.
- **Conventional type** (for next commit): `fix` + scope `recruitment`

### Proposed Commit Message

```
fix(recruitment): disable action buttons when recruitment exercise is closed

Closed recruitment exercises previously kept Edit Recruitment, Close
Recruitment, pipeline stage delete/add controls, drag reordering, and
candidate action buttons active even after status changed to Closed.

- Added reliable closed-status detection and handler guards in
  RecruitmentManagement so closed exercises cannot be edited, closed
  again, reordered, or mutated.
- Disabled Edit Recruitment and Close Recruitment header buttons and
  added a clear banner stating that actions are locked for closed
  exercises.
- Locked pipeline drag-and-drop reordering and disabled Add Stage,
  stage Edit/Delete/Move arrows, Candidate Feedback/Move checkboxes and
  actions, plus mutation controls inside CandidateProfileModal.
- Added Playwright verification covering closed vs open recruitment
  exercises.
```

---

## 2026-12-13 23:36 (WAT) — Add corporate company layers, targeted pitches by sector/company, and Pitch-to-Inbox discussions

- **Repo**: `bejite-frontend` (branch: `dev.emma`)
- **Summary**: Extended corporate and individual recruiter onboarding and profiles with organization Sector, Number of Employees, Company Age (`0-4`, `5-10`, etc.), and Organization Type; upgraded Pitch creation and discovery to filter and direct Pitches to matching sectors and specific registered companies; and connected Pitch CTA interactions and notifications directly to the creator's `/chats` Inbox with Pitch discussion banners and deep-linked message bubbles.
- **Changed**: `src/constants/companyProfileOptions.js`, `src/pages/corporate/CompanyDetails.jsx`, `src/pages/individual/ProfileSetup.jsx`, `src/services/recruitersApi.js`, `src/utils/profileUtils.js`, `src/components/profile/ProfileIdentitySidebar.jsx`, `src/pages/Profile.jsx`, `src/services/pitchesApi.js`, `src/components/pitch/modal/pitchModalConstants.js`, `src/components/pitch/modal/steps/{Step4Audience,Step6Review}.jsx`, `src/components/pitch/{CreatePitchModal,PitchDetailsCard,PitchPreviewModal,MyPitchesView}.jsx`, `src/components/pitch/modal/PitchSuccessView.jsx`, `src/pages/pitch/PitchPage.jsx`, `src/utils/{pitchInbox,conversationPreview}.js`, `src/pages/employerDashboard/{Chat,Notifications}.jsx`, `src/components/recruterchats/chats-middle.jsx`, `src/components/chat/ChatMessageBubble.jsx`, `src/components/notifications/NotificationDropdown.jsx`, `src/components/NewsFeedHeader.jsx`, `e2e/corporate-pitch-inbox.spec.js`, `playwright.config.js`.
- **Conventional type** (for next commit): `feat` + scope `pitch`

### Proposed Commit Message

```
feat(pitch): add corporate sector targeting and inbox pitch discussions

Previously, clicking a Pitch CTA button did not start a conversation in
the creator's Inbox, making it harder to follow up on Pitch interest. At
the same time, corporate employers did not share their industry sector,
team size, or company age during signup, so Pitch creators could not
target specific sectors or organizations.

- Added Industry Sector, Number of Employees, Age of Company (0-4, 5-10,
  11-20, 21-50, 50+ years), and Organization Type to corporate company
  setup, individual recruiter setup, recruiter discovery, and recruiter
  profile pages.
- Upgraded Pitch audience targeting and discovery so creators can pick
  sectors, company sizes, and company ages, select specific matching
  companies to direct their Pitch to, and filter Pitch Hub by sector.
- Connected Pitch CTA clicks and Inbox actions to automatically notify
  the creator's Inbox with a Pitch inquiry message, added a "Continue
  Discussion in Inbox" action, pinned a Pitch Discussion context banner
  with clickable View Pitch links inside `/chats`, and deep-linked
  pitch notifications straight into the inbox conversation.
- Added Playwright end-to-end tests covering corporate profile layers,
  targeted Pitch creation, and Pitch-to-Inbox notifications and chat
  continuation.
```

---

## 2026-12-07 10:03 (WAT) — Make Skills Category strictly select-only and strip invalid typed categories

- **Repo**: `bejite-frontend` (branch: `dev.emma`)
- **Summary**: Replaced the free-text Skill Category input on `/skills` and `/edit-profile/skills` with a strict select-only dropdown backed solely by the 9 official categories (`Internship`, `Entry-Level`, `Junior`, `Mid-Level`, `Senior`, `Lead`, `Manager`, `Director`, `Executive (C-Level)`), stopped fetching user-typed category suggestions from `/api/cv-builder/suggestions/skills/category`, and sanitized previously typed-in invalid categories from saved skill displays and profile views.
- **Changed**: `src/data/skillsData.js`, `src/utils/profileSkills.js`, `src/components/forms/AutocompleteInput.jsx`, `src/pages/jobseekerSignup/cvBuilder/Skills.jsx`, `Admin-frontend/src/data/skillsData.js`, `Admin-frontend/src/utils/profileSkills.js`, `Admin-frontend/src/components/forms/AutocompleteInput.jsx`, `src/utils/skillCategories.test.js`, `e2e/skills-category-select.spec.js`, `playwright.config.js`.
- **Conventional type** (for next commit): `fix` + scope `cv`

### Proposed Commit Message

```
fix(cv): make skill category select-only and remove invalid custom categories

The Skills form previously used a free-text autocomplete input for the
Category field, which let users type arbitrary text (like "gssh" or
"Frontend") and pulled previously typed entries (such as "Administrative
skill" and "Social media management,content creator and digital
marketing") back into the dropdown for everyone.

- Replaced the Skill Category input with a strict select-only dropdown
  limited to the 9 official categories (Internship, Entry-Level, Junior,
  Mid-Level, Senior, Lead, Manager, Director, Executive (C-Level)),
  disabling typing, "+ Add" creation, and remote suggestion fetching.
- Added category whitelist normalization in `skillsData.js` and
  `profileSkills.js` (and mirrored it in `Admin-frontend`) so previously
  typed custom categories are stripped from skill badges across profiles
  and the Skills editor, with an inline select prompt to assign a valid
  category on legacy saved skills.
- Added unit tests and a Playwright end-to-end test verifying the
  select-only dropdown, blocked remote category suggestions, and cleanup
  of legacy typed categories.
```

---

## 2026-12-06 23:38 (WAT) — Add multi-criteria connections search and subscription-gated recruiter interview invitations

- **Repo**: `bejite-frontend` (branch: `dev.emma`)
- **Summary**: Upgraded the Connections page so all users can search connections and discover peers by job title, state/location, school/institution, skills, and natural phrases (such as "Frontend Developer in Lagos"), fixed the `/api/connections/search` `{ data: [...] }` payload handling bug, and enabled recruiters to invite candidates for interviews exclusively when searched from their own connections/followers and holding an active paid subscription.
- **Changed**: `src/utils/connectionSearch.js`, `src/utils/connectionSearch.test.js`, `src/utils/recruiterSubscription.js`, `src/utils/recruiterSubscription.test.js`, `src/services/connectionsApi.js`, `src/services/followsApi.js`, `src/services/messagingService.js`, `src/components/NewsFeedHeader.jsx`, `src/components/connections/ConnectionSearchBar.jsx`, `src/components/connections/SubscriptionRequiredModal.jsx`, `src/components/connections/ConnectionCard.jsx`, `src/components/connections/ConnectionList.jsx`, `src/components/connections/RequestCard.jsx`, `src/components/connections/RequestList.jsx`, `src/components/connections/index.js`, `src/components/candidate-search-page/InterviewInviteModal.jsx`, `src/pages/Connections.jsx`, `e2e/connections-search-invite.spec.js`, `playwright.config.js`.
- **Conventional type** (for next commit): `feat` + scope `connections`

### Proposed Commit Message

```
feat(connections): add multi-field connection search and subscription-gated recruiter interview invites

Users previously could only search connections by name or email, and
searching by job title or location returned empty results because the
frontend missed the live search response format and lacked CV profile
metadata on connection rows. Recruiters also needed a safe way to invite
candidates found inside their connections only when subscribed.

- Added natural-phrase and structured filtering on the Connections page
  so users can search by job title, state/location, school/institution,
  and skills (for example "Frontend Developer in Lagos" or "Growth
  Marketer"), backed by session-cached CV metadata enrichment and
  multi-source People discovery search.
- Fixed `/api/connections/search` response handling to read both `data`
  and `users` payloads and stopped firing discovery search requests when
  viewing Followers or My Network.
- Added connection-scoped, subscription-gated recruiter interview
  invitations: recruiters only see "Invite for Interview" for eligible
  candidates searched from their own connections or followers, and
  unsubscribed recruiters are prompted with a subscription modal linking
  to plans while subscribed recruiters open the interview invite flow.
- Added unit tests and Playwright end-to-end coverage for multi-field
  search, People discovery, and both subscribed and unsubscribed
  recruiter invite flows.
```

---

## 2026-12-06 20:44 (WAT) — Restore recruiter setup redirects and scope news-feed signup redirect to jobseekers only

- **Repo**: `bejite-frontend` (branch: `dev.emma`)
- **Summary**: Fixed the employer/recruiter signup flow so choosing Corporate goes to `/corporate/basic-details` and choosing Individual goes to `/individual/basic-details`, while keeping the direct post-signup redirect to `/news-feed` exclusively for jobseekers after selecting recruiters and clicking Continue on `/jobconnection`.
- **Changed**: `src/pages/EmployerOpt.jsx`, `src/pages/SignUp.jsx`, `src/pages/individual/InReview.jsx`, `src/pages/corporate/InReview.jsx`, `e2e/public-pages-cv-signup.spec.js`.
- **Conventional type** (for next commit): `fix` + scope `auth`

### Proposed Commit Message

```
fix(auth): keep recruiter setup redirects and scope news-feed signup redirect to jobseekers

Earlier changes sent newly signed-up employers straight to the news feed
instead of their onboarding setup forms. The direct redirect to the news
feed should only apply to jobseekers once they select recruiters and
click Continue.

- Restored EmployerOpt routing so Corporate employers go to
  /corporate/basic-details and Individual recruiters go to
  /individual/basic-details after completing role selection.
- Kept the /news-feed redirect in jobseekerSignup/JobConnection.jsx so
  jobseekers land on the news feed after selecting recruiters and
  clicking Continue.
- Restored original SignUp and recruiter InReview navigation so employer
  onboarding is unchanged, and updated Playwright tests to verify both
  corporate and individual recruiter setup routes.
```

---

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
