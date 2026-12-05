import React from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Ban,
  CheckCircle2,
  ExternalLink,
  Flag,
  Lock,
  Mail,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import AboutPageHeader from "../../components/AboutPageHeader";
import {
  EditorialPageHero,
  EditorialSectionCard,
  InfoCallout,
  PublicPageFooter,
  TableOfContentsSidebar,
} from "../../components/publicPages";

const SECURITY_TOC = [
  { id: "overview", shortNumber: "01", label: "Platform Safety Overview" },
  { id: "red-flags", shortNumber: "02", label: "Red Flags to Watch For" },
  { id: "before-responding", shortNumber: "03", label: "Before You Respond" },
  { id: "report-suspicious", shortNumber: "04", label: "Reporting Suspicious Activity" },
  { id: "phishing-vs-spoofing", shortNumber: "05", label: "Phishing vs. Spoofing" },
  { id: "verify-employers", shortNumber: "06", label: "Verify Employer Authenticity" },
  { id: "summary", shortNumber: "07", label: "In Summary" },
];

const RED_FLAGS = [
  "Request sensitive personal details like bank or card information via phone, chat, or email.",
  "Fail to provide verifiable contact or business information.",
  "Ask for money for job placement, registration, training, or recruitment processes.",
  "Promise visas, travel documents, or overseas employment in exchange for payment.",
];

const BEFORE_RESPONDING = [
  "Conduct independent research about the employer.",
  "Verify their business registration and online presence.",
  "Visit physical addresses with a trusted companion when necessary.",
  "Be skeptical of free email domains (e.g. Gmail, Yahoo) being used for official communication.",
];

const SPOOFING_CHECKS = [
  "Mismatch between email domain and company name.",
  "Lack of full contact details.",
  "Overseas offers with minimal verification.",
  "Unsolicited job offers that ask for payment.",
];

const VERIFICATION_CHECKLIST = [
  "Have you heard of the company before?",
  "Does the company have a verified website and physical address?",
  "Does the recruiter use a professional company email domain (e.g. hr@xyzgroup.com vs xyzgroup@gmail.com)?",
  "Are they asking you to visit a private residence? Proceed with caution and bring someone along.",
  "Does the company request payment for interviews, visas, or job offers?",
  "Search online for reviews or scam alerts related to the company.",
  "Be extra cautious with offers from high-risk regions or involving vague job descriptions.",
];

export default function SecurityAdvice() {
  const sidebarReportCard = (
    <div className="rounded-2xl border border-rose-200 bg-rose-50/75 p-5 space-y-3">
      <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-rose-700">
        <ShieldAlert className="w-4 h-4" />
        <span>Spotted a Scam?</span>
      </div>
      <p className="text-xs text-rose-950/80 leading-relaxed">
        Use the in-app <strong>Report</strong> and <strong>Block</strong>{" "}
        buttons immediately, or forward evidence to our safety team.
      </p>
      <a
        href="mailto:complaint@bejite.com"
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 px-3.5 py-2.5 text-xs font-semibold text-white transition-colors"
      >
        <Mail className="w-3.5 h-3.5" />
        <span>complaint@bejite.com</span>
      </a>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFBF9] flex flex-col">
      <AboutPageHeader headerText="SECURITY ADVICE" />

      <EditorialPageHero
        eyebrow="Trust & Safety Center"
        eyebrowIcon={ShieldCheck}
        titlePrefix="Bejite"
        titleHighlight="Security Advice"
        subtitle="Stay vigilant during your job search. Learn how to spot recruitment scams, recognize phishing or spoofing attempts, verify employers, and report suspicious activity immediately."
        actions={[
          {
            label: "View Red Flags",
            href: "#red-flags",
            variant: "primary",
          },
          {
            label: "Report an Issue",
            href: "#report-suspicious",
            variant: "secondary",
          },
        ]}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-12">
        <div className="lg:grid lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-10 items-start">
          <TableOfContentsSidebar
            title="Safety Topics"
            items={SECURITY_TOC}
            footerCard={sidebarReportCard}
          />

          <div className="space-y-6 min-w-0">
            <EditorialSectionCard
              id="overview"
              number={1}
              title="Platform Safety Overview"
            >
              <p>
                <a
                  href="https://www.bejite.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#16730F] underline decoration-[#16730F]/40 underline-offset-2 hover:text-[#1A3E32]"
                >
                  Bejite.com
                </a>{" "}
                is a platform that connects jobseekers and employers. We are not
                a recruitment agency, labor consultant, or employment partner of
                any organization. Rather, Bejite serves as a public platform
                utilized by a wide range of recruiters, placement agencies, and
                corporate employers.
              </p>
              <p>
                To maintain a safe and trustworthy environment for all users,
                every employer must accept and abide by our Terms and
                Conditions, which include strict measures to detect and prevent
                fraud and misuse.
              </p>
              <InfoCallout
                variant="amber"
                title="Stay Alert: Avoid Recruitment Scams"
              >
                Unfortunately, some individuals may attempt to misuse platforms
                like Bejite by sending fake job offers or conducting fraudulent
                interviews in order to collect personal information or money
                from unsuspecting users. If we receive reports or complaints of
                suspicious messages, impersonations, or employers requesting
                payments, we immediately investigate and may suspend or
                permanently block the offender&apos;s access.
              </InfoCallout>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="red-flags"
              number={2}
              title="Red Flags to Watch For"
              tone="danger"
              badge="High Alert"
            >
              <p className="font-semibold text-rose-900">
                Be cautious of employers or recruiters who:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {RED_FLAGS.map((flag) => (
                  <div
                    key={flag}
                    className="rounded-xl border border-rose-200 bg-white p-4 flex items-start gap-3"
                  >
                    <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span className="text-xs sm:text-sm text-[#2F473E] leading-relaxed">
                      {flag}
                    </span>
                  </div>
                ))}
              </div>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="before-responding"
              number={3}
              title="Before You Respond to Suspicious Messages"
            >
              <p>Take these protective steps before replying or sharing data:</p>
              <ul className="space-y-2.5">
                {BEFORE_RESPONDING.map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16730F] shrink-0 mt-1" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <InfoCallout variant="emerald" title="Important Note">
                Bejite does not endorse any employer who engages in fraudulent
                communication or activity, which is a direct violation of our
                terms of service.
              </InfoCallout>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="report-suspicious"
              number={4}
              title="Reporting Suspicious Activity"
            >
              <p>If you receive a suspicious message or job offer:</p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="rounded-xl border border-[#1A3E32]/10 bg-[#F6F8F6] p-4 space-y-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                    <Flag className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4A635A]">
                    Step 1
                  </p>
                  <p className="text-sm font-bold text-[#1A3E32]">
                    Report Immediately
                  </p>
                  <p className="text-xs text-[#4A635A] leading-relaxed">
                    Use the &ldquo;Report&rdquo; button right away so our team
                    can review the account.
                  </p>
                </div>

                <div className="rounded-xl border border-[#1A3E32]/10 bg-[#F6F8F6] p-4 space-y-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                    <Ban className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#4A635A]">
                    Step 2
                  </p>
                  <p className="text-sm font-bold text-[#1A3E32]">
                    Block the Sender
                  </p>
                  <p className="text-xs text-[#4A635A] leading-relaxed">
                    Use the &ldquo;Block&rdquo; button to immediately prevent
                    any further contact.
                  </p>
                </div>

                <div className="rounded-xl border border-[#16730F]/20 bg-[#EAF4E9]/60 p-4 space-y-2">
                  <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#16730F] text-white">
                    <Mail className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#16730F]">
                    Step 3
                  </p>
                  <p className="text-sm font-bold text-[#1A3E32]">
                    Email Our Team
                  </p>
                  <a
                    href="mailto:complaint@bejite.com"
                    className="inline-block text-xs font-semibold text-[#16730F] underline break-all"
                  >
                    complaint@bejite.com
                  </a>
                </div>
              </div>
              <p className="text-sm text-[#4A635A]">
                We are committed to ensuring that your job search on Bejite
                remains secure, professional, and fraud-free.
              </p>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="phishing-vs-spoofing"
              number={5}
              title="Understand Online Scams: Phishing vs. Spoofing"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#1A3E32]/12 bg-[#F6F8F6]/70 p-5 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4E9] text-[#16730F]">
                      <Lock className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-[#1A3E32]">
                      Phishing
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4A635A] leading-relaxed">
                    Phishing refers to fake emails or links designed to trick
                    you into revealing login credentials or personal data. These
                    messages often direct you to counterfeit login pages that
                    capture your details or ask you to download harmful files.
                  </p>
                  <a
                    href="https://www.antiphishing.org/resources/overview"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#16730F] hover:underline"
                  >
                    <span>Learn more at antiphishing.org</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>

                <div className="rounded-xl border border-[#1A3E32]/12 bg-[#F6F8F6]/70 p-5 space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#FFF8EB] text-[#9A6310]">
                      <ShieldAlert className="w-4 h-4" />
                    </div>
                    <h3 className="text-base font-bold text-[#1A3E32]">
                      Spoofing
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#4A635A] leading-relaxed">
                    Spoofing involves sending fake emails that appear to come
                    from reputable companies. They may contain job offers,
                    financial requests, or misleading attachments. Always check
                    for:
                  </p>
                  <ul className="space-y-1.5 text-xs sm:text-sm text-[#2F473E]">
                    {SPOOFING_CHECKS.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#16730F] shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <InfoCallout
                variant="emerald"
                icon={Lock}
                title="Bejite Security Guarantee"
              >
                Bejite will never ask you to download software or provide
                personal details through external links.
              </InfoCallout>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="verify-employers"
              number={6}
              title="Tips to Verify Employer Authenticity"
            >
              <p>
                Before engaging further with a recruiter or accepting an offer,
                run through these quick checks:
              </p>
              <div className="space-y-2.5">
                {VERIFICATION_CHECKLIST.map((tip, index) => (
                  <div
                    key={tip}
                    className="rounded-xl border border-[#1A3E32]/10 bg-[#F6F8F6]/60 px-4 py-3 flex items-start gap-3"
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#EAF4E9] text-[#16730F] text-xs font-bold mt-0.5">
                      {index + 1}
                    </span>
                    <span className="text-xs sm:text-sm text-[#1A3E32] leading-relaxed">
                      {tip}
                    </span>
                  </div>
                ))}
              </div>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="summary"
              number={7}
              title="In Summary"
              tone="emerald"
            >
              <p>
                Bejite is committed to creating a safe and empowering job search
                experience for everyone. While we actively monitor and respond
                to fraudulent activity, your vigilance and quick reporting help
                protect others too.
              </p>
              <div className="rounded-xl bg-[#1A3E32] text-white p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-sm sm:text-base font-bold">
                    If in doubt, don&apos;t engage — report instead.
                  </p>
                  <p className="text-xs sm:text-sm text-emerald-100/80">
                    Together, we can build a trustworthy and transparent job
                    marketplace.
                  </p>
                </div>
                <Link
                  to="/privacy-policy"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs sm:text-sm font-bold text-[#1A3E32] hover:bg-[#EAF4E9] transition-colors shrink-0"
                >
                  <UserCheck className="w-4 h-4 text-[#16730F]" />
                  <span>Privacy Policy</span>
                </Link>
              </div>
            </EditorialSectionCard>
          </div>
        </div>
      </main>

      <PublicPageFooter />
    </div>
  );
}
