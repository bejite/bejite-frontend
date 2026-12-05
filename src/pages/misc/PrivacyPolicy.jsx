import React from "react";
import { Link } from "react-router-dom";
import {
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Lock,
  Mail,
  Phone,
  Scale,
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

const POLICY_TOC = [
  { id: "introduction", shortNumber: "01", label: "Introduction" },
  { id: "purpose", shortNumber: "02", label: "Purpose of This Policy" },
  { id: "what-we-collect", shortNumber: "03", label: "What We Collect" },
  { id: "how-we-collect", shortNumber: "04", label: "How We Collect Your Data" },
  { id: "use-and-disclosure", shortNumber: "05", label: "Use & Disclosure" },
  { id: "children", shortNumber: "06", label: "Children & Young People" },
  { id: "storage-and-security", shortNumber: "07", label: "Storage & Security" },
  { id: "data-quality", shortNumber: "08", label: "Data Quality & Correction" },
  { id: "your-rights", shortNumber: "09", label: "Your Rights" },
  { id: "cookies-analytics", shortNumber: "10", label: "Cookies & Analytics" },
  { id: "third-party-links", shortNumber: "11", label: "Third-Party Websites" },
  { id: "email-communications", shortNumber: "12", label: "Electronic Communications" },
  { id: "third-party-disclosures", shortNumber: "13", label: "Third-Party Disclosures" },
  { id: "breaches", shortNumber: "14", label: "Breaches & Safeguards" },
  { id: "complaints-enquiries", shortNumber: "15", label: "Complaints & Enquiries" },
  { id: "policy-changes", shortNumber: "16", label: "Changes to This Policy" },
];

const TRUST_HIGHLIGHTS = [
  {
    icon: Lock,
    title: "We Never Sell Your Data",
    description:
      "Your personal details are used strictly to operate, secure, and improve the Bejite platform — never sold to third parties.",
  },
  {
    icon: UserCheck,
    title: "Consent-First Collection",
    description:
      "Sensitive information is only collected with your explicit consent or where strictly authorized under applicable law.",
  },
  {
    icon: Clock,
    title: "30-Day Rights Guarantee",
    description:
      "Request access, corrections, or raise privacy concerns at any time and receive a written response within 30 calendar days.",
  },
];

function PolicyBulletList({ items }) {
  return (
    <ul className="space-y-2.5">
      {items.map((item) => (
        <li key={item} className="flex items-start gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#16730F] shrink-0 mt-1" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export default function PrivacyPolicy() {
  const sidebarContactCard = (
    <div className="rounded-2xl border border-[#16730F]/20 bg-gradient-to-br from-[#1A3E32] to-[#235242] p-5 text-white shadow-sm space-y-3">
      <div className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FFB547]">
        <ShieldCheck className="w-4 h-4" />
        <span>Privacy Support</span>
      </div>
      <p className="text-xs text-emerald-50/85 leading-relaxed">
        Questions about your personal data, access requests, or privacy rights?
        Reach our compliance desk directly.
      </p>
      <div className="space-y-2 pt-1 text-xs">
        <a
          href="mailto:complaint@bejite.com"
          className="flex items-center gap-2 text-white hover:text-[#FFB547] transition-colors break-all font-medium"
        >
          <Mail className="w-3.5 h-3.5 text-[#FFB547] shrink-0" />
          <span>complaint@bejite.com</span>
        </a>
        <a
          href="tel:+2348068735953"
          className="flex items-center gap-2 text-white hover:text-[#FFB547] transition-colors font-medium"
        >
          <Phone className="w-3.5 h-3.5 text-[#FFB547] shrink-0" />
          <span>+234 806 873 5953</span>
        </a>
      </div>
      <Link
        to="/security-advice"
        className="mt-2 inline-flex w-full items-center justify-center rounded-xl bg-white/15 hover:bg-white/25 px-3 py-2 text-xs font-semibold text-white transition-colors"
      >
        Read Security Advice
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAFBF9] flex flex-col">
      <AboutPageHeader headerText="PRIVACY POLICY" />

      <EditorialPageHero
        eyebrow="Legal & Data Protection"
        eyebrowIcon={Scale}
        titlePrefix="Bejite"
        titleHighlight="Privacy Policy"
        subtitle="How SolPro Innovative Technologies Limited collects, uses, protects, and respects your personal information across www.bejite.com."
        metaItems={[
          { icon: Calendar, label: "Effective Date: 1st May, 2025" },
          { icon: Building2, label: "SolPro Innovative Technologies Limited" },
          { icon: ShieldCheck, label: "Nigerian Privacy Law Compliant" },
        ]}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {TRUST_HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
            <div
              key={title}
              className="rounded-2xl border border-[#1A3E32]/10 bg-white p-5 shadow-[0_2px_12px_rgba(26,62,50,0.04)] flex items-start gap-3.5"
            >
              <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4E9] text-[#16730F] border border-[#16730F]/15">
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[#1A3E32]">{title}</h2>
                <p className="mt-1 text-xs text-[#4A635A] leading-relaxed">
                  {description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </EditorialPageHero>

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12 py-10 sm:py-12">
        <div className="lg:grid lg:grid-cols-[270px_minmax(0,1fr)] lg:gap-10 items-start">
          <TableOfContentsSidebar
            title="Policy Sections"
            items={POLICY_TOC}
            footerCard={sidebarContactCard}
          />

          <div className="space-y-6 min-w-0">
            <EditorialSectionCard
              id="introduction"
              number={1}
              title="Introduction"
            >
              <p>
                SolPro Innovative Technologies Limited (&ldquo;SolPro&rdquo;)
                manages{" "}
                <a
                  href="https://www.bejite.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#16730F] underline decoration-[#16730F]/40 underline-offset-2 hover:text-[#1A3E32]"
                >
                  www.bejite.com
                </a>
                , a platform that connects employers with job seekers globally.
              </p>
              <p>
                This Privacy Policy outlines how we collect, use, store, and
                disclose your personal information. It applies to all users of
                the Bejite platform, including:
              </p>
              <PolicyBulletList
                items={[
                  "Employers, employees, and job seekers.",
                  "Employment service providers and program participants.",
                  "Contractors, suppliers, consultants, and grant applicants.",
                  "Policy stakeholders, researchers, and competition entrants.",
                  "Individuals whose data is shared with us by third parties.",
                  "Current, past, or prospective SolPro or Bejite employees.",
                ]}
              />
            </EditorialSectionCard>

            <EditorialSectionCard
              id="purpose"
              number={2}
              title="Purpose of This Policy"
            >
              <p>This policy aims to:</p>
              <PolicyBulletList
                items={[
                  "Describe the types of personal information we collect.",
                  "Explain how we collect, use, store, and disclose this data.",
                  "Clarify your rights regarding your information.",
                  "Ensure compliance with applicable Nigerian privacy laws.",
                  "Inform you of your options for access, correction, or complaints.",
                ]}
              />
            </EditorialSectionCard>

            <EditorialSectionCard
              id="what-we-collect"
              number={3}
              title="What We Collect"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#1A3E32]/10 bg-[#F6F8F6]/70 p-4 sm:p-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#16730F]">
                    Personal Information
                  </p>
                  <PolicyBulletList
                    items={[
                      "Name, contact details, address, and photo.",
                      "Identity details (e.g., date of birth, NIN, passport, etc.).",
                      "Employment history, financial records, and education.",
                      "Demographic and family-related details.",
                    ]}
                  />
                </div>

                <div className="rounded-xl border border-[#FFB547]/35 bg-[#FFF8EB]/60 p-4 sm:p-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#9A6310]">
                    Sensitive Information
                  </p>
                  <PolicyBulletList
                    items={[
                      "Health, genetic, biometric, or disability status.",
                      "Racial, ethnic, political, or religious affiliations.",
                      "Sexual orientation, union memberships, or criminal history.",
                    ]}
                  />
                </div>
              </div>

              <InfoCallout variant="emerald" title="Explicit Consent Standard">
                We only collect sensitive data with your consent or where
                legally authorized.
              </InfoCallout>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="how-we-collect"
              number={4}
              title="How We Collect Your Data"
            >
              <p>We collect personal information via:</p>
              <PolicyBulletList
                items={[
                  "Online forms, paper-based documents, emails, and phone calls.",
                  "Meetings, events, websites, or social media interactions.",
                  "Third parties (e.g., government bodies, employment agencies).",
                ]}
              />
              <InfoCallout variant="slate" title="Anonymity & Pseudonyms">
                You may choose to remain anonymous or use a pseudonym where
                practical.
              </InfoCallout>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="use-and-disclosure"
              number={5}
              title="Use and Disclosure of Your Information"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#1A3E32]/10 bg-[#F6F8F6]/70 p-4 sm:p-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#16730F]">
                    How We Use Your Data
                  </p>
                  <PolicyBulletList
                    items={[
                      "Operate and improve our platform.",
                      "Administer programs, manage staff, and provide services.",
                      "Respond to feedback and inquiries.",
                      "Conduct research, analysis, and audits.",
                    ]}
                  />
                </div>

                <div className="rounded-xl border border-[#1A3E32]/10 bg-[#F6F8F6]/70 p-4 sm:p-5 space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#1A3E32]">
                    When Data May Be Disclosed
                  </p>
                  <PolicyBulletList
                    items={[
                      "External consultants, researchers, and law enforcement (where required).",
                      "Overseas entities only with your consent or where compliant with law.",
                      "Contractors bound by strict privacy obligations.",
                    ]}
                  />
                </div>
              </div>

              <InfoCallout variant="emerald" title="Zero Data-Selling Pledge">
                We never sell your personal data.
              </InfoCallout>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="children"
              number={6}
              title="Children and Young People"
            >
              <p>
                For individuals under 18, we seek consent from a parent or
                guardian. Where appropriate, young people aged 18 and over may
                consent directly.
              </p>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="storage-and-security"
              number={7}
              title="Storage and Security"
            >
              <p>
                We store personal information in secure electronic and paper
                formats, including cloud systems. We apply appropriate
                safeguards to prevent unauthorized access, loss, or misuse and
                conduct regular audits to ensure compliance.
              </p>
              <p>
                Learn practical steps to stay safe online in our{" "}
                <Link
                  to="/security-advice"
                  className="font-semibold text-[#16730F] underline decoration-[#16730F]/40 underline-offset-2 hover:text-[#1A3E32]"
                >
                  Security Advice Center
                </Link>
                .
              </p>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="data-quality"
              number={8}
              title="Data Quality and Correction"
            >
              <p>
                We aim to maintain accurate and up-to-date information. You may
                request corrections if your data is inaccurate, outdated, or
                incomplete.
              </p>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="your-rights"
              number={9}
              title="Your Rights"
            >
              <p>As a Bejite user, you may:</p>
              <PolicyBulletList
                items={[
                  "Request access to the personal information we hold about you.",
                  "Ask for corrections to inaccurate or misleading data.",
                  "Lodge complaints regarding breaches of your privacy.",
                ]}
              />
              <InfoCallout variant="emerald" title="Response Commitment">
                We will respond within 30 calendar days. If we deny a request,
                we will provide a clear written explanation.
              </InfoCallout>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="cookies-analytics"
              number={10}
              title="Cookies, Analytics & Online Tracking"
            >
              <p>
                Our servers log standard visitor information to keep Bejite fast
                and reliable. We use:
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-xl border border-[#1A3E32]/10 bg-[#F6F8F6]/70 p-4">
                  <p className="font-bold text-[#1A3E32] text-sm mb-1">
                    Cookies
                  </p>
                  <p className="text-xs sm:text-sm text-[#4A635A] leading-relaxed">
                    Used to enhance your browsing experience; these do not store
                    personal data.
                  </p>
                </div>
                <div className="rounded-xl border border-[#1A3E32]/10 bg-[#F6F8F6]/70 p-4">
                  <p className="font-bold text-[#1A3E32] text-sm mb-1">
                    Google Analytics
                  </p>
                  <p className="text-xs sm:text-sm text-[#4A635A] leading-relaxed">
                    Used to anonymously analyze website usage; analytics data
                    may be stored on servers in the United States.
                  </p>
                </div>
              </div>
              <p className="text-xs sm:text-sm text-[#4A635A]">
                You may disable cookies at any time through your browser
                settings.
              </p>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="third-party-links"
              number={11}
              title="Links to Third-Party Websites"
            >
              <p>
                Our website may contain external links. We are not responsible
                for their content or privacy practices, and we recommend
                reviewing their policies individually before sharing personal
                information.
              </p>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="email-communications"
              number={12}
              title="Email and Electronic Communications"
            >
              <p>
                Electronic communication involves inherent risks. When you
                contact us by email or subscribe to updates, we use your
                information solely for the intended purposes.
              </p>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="third-party-disclosures"
              number={13}
              title="Third-Party Disclosures"
            >
              <p>
                We may disclose data in specific circumstances, such as:
              </p>
              <PolicyBulletList
                items={[
                  "Publications (e.g., reports or media content with your consent).",
                  "Overseas research collaborations (with your consent).",
                  "Legal or law enforcement purposes (where legally authorized).",
                ]}
              />
              <p>
                We ensure third-party recipients follow privacy protections
                consistent with Nigerian law.
              </p>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="breaches"
              number={14}
              title="Breaches and Accidental Disclosures"
            >
              <p>
                We take any unauthorized disclosure seriously and follow a
                structured breach-handling protocol. Sanctions may apply to
                unauthorized disclosures.
              </p>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="complaints-enquiries"
              number={15}
              title="Complaints and Enquiries"
              tone="emerald"
            >
              <p>
                To request access, request corrections, or make a privacy
                complaint, contact our privacy team through either channel
                below:
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <a
                  href="mailto:complaint@bejite.com"
                  className="group flex items-center gap-3.5 rounded-xl border border-[#16730F]/20 bg-white p-4 hover:border-[#16730F] hover:shadow-sm transition-all"
                >
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4E9] text-[#16730F] group-hover:bg-[#16730F] group-hover:text-white transition-colors">
                    <Mail className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A635A]">
                      Email
                    </p>
                    <p className="text-sm font-bold text-[#1A3E32] truncate">
                      complaint@bejite.com
                    </p>
                  </div>
                </a>

                <a
                  href="tel:+2348068735953"
                  className="group flex items-center gap-3.5 rounded-xl border border-[#16730F]/20 bg-white p-4 hover:border-[#16730F] hover:shadow-sm transition-all"
                >
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#EAF4E9] text-[#16730F] group-hover:bg-[#16730F] group-hover:text-white transition-colors">
                    <Phone className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#4A635A]">
                      Phone
                    </p>
                    <p className="text-sm font-bold text-[#1A3E32]">
                      +234 806 873 5953
                    </p>
                  </div>
                </a>
              </div>

              <InfoCallout variant="slate" title="Escalation Option">
                If you are unsatisfied with our response, you may escalate your
                complaint to the Consumer Protection Council or another
                authorized oversight body.
              </InfoCallout>
            </EditorialSectionCard>

            <EditorialSectionCard
              id="policy-changes"
              number={16}
              title="Changes to This Policy"
            >
              <p>
                This Privacy Policy may be updated periodically to reflect
                regulatory or platform updates. We encourage you to review this
                page regularly for any changes.
              </p>
            </EditorialSectionCard>
          </div>
        </div>
      </main>

      <PublicPageFooter />
    </div>
  );
}
