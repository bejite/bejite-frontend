import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Compass,
  Laptop,
  MessageSquare,
  Search,
  Sparkles,
  UserCheck,
  Users,
  Zap,
} from "lucide-react";
import AboutPageHeader from "../../components/AboutPageHeader";
import {
  EditorialPageHero,
  InfoCallout,
  PublicPageFooter,
} from "../../components/publicPages";

const VALUE_PILLARS = [
  {
    icon: Zap,
    eyebrow: "Instant Discovery",
    title: "Why Post a Job?",
    description:
      "With bejite.com, you do not have to wait months after posting a listing. Fill critical vacancies in your first few clicks by searching directly for qualified candidates who match your criteria.",
  },
  {
    icon: Users,
    eyebrow: "Global Talent Pool",
    title: "The Right Fit for Your Jobs",
    description:
      "Millions of people visit bejite.com every month, giving employers direct access to vetted, capable talent across every industry and discipline.",
  },
  {
    icon: Laptop,
    eyebrow: "Built for Productivity",
    title: "Optimized for Desktop",
    description:
      "Over 80% of career searches happen on desktop. Bejite delivers a fast, comprehensive workspace today — with our dedicated mobile app on the way.",
  },
  {
    icon: Award,
    eyebrow: "Proven Results",
    title: "More Quality Hires",
    description:
      "Bejite is designed to bridge the gap between employers and talent faster than traditional job boards, powering higher-quality hires across any field, anywhere.",
  },
];

const EMPLOYER_STEPS = [
  {
    step: "01",
    icon: Building2,
    title: "Create & Log In as an Employer",
    description:
      "Set up your individual or corporate employer account in minutes and enter your company or role details.",
  },
  {
    step: "02",
    icon: Search,
    title: "Search with Advanced Search Engine (ASE)",
    description:
      "Visit the Advanced Search page, enter the exact skills, qualifications, and preferences you need, and instantly view every candidate who matches.",
  },
  {
    step: "03",
    icon: MessageSquare,
    title: "Chat, Interview & Hire — Free First Step",
    description:
      "Interview candidates directly through our dedicated online chat system (easy and free!) or call them for a physical interview. Review applications, manage candidates, and schedule interviews all in one place.",
  },
];

const JOBSEEKER_STEPS = [
  {
    step: "01",
    icon: UserCheck,
    title: "Create Your Jobseeker Account",
    description:
      "Sign up as a jobseeker and choose your availability mode so employers know when you are ready for opportunities.",
  },
  {
    step: "02",
    icon: Briefcase,
    title: "Complete Every Field in Your Profile & CV",
    description:
      "Filling out every section of your profile and CV maximizes your visibility in employer searches and surfaces you to recruiters who need your skills.",
  },
  {
    step: "03",
    icon: Users,
    title: "Follow Employers, Network & Manage Offers",
    description:
      "Follow as many employers as you wish to stay informed on sector developments and build direct relationships. Connect with fellow jobseekers, review applications, and manage offers and interviews from your Bejite account.",
  },
];

export default function About() {
  const location = useLocation();
  const [guideAudience, setGuideAudience] = useState("all");

  useEffect(() => {
    if (!location.hash) return;
    const targetId = location.hash.replace(/^#/, "");
    const el = document.getElementById(targetId);
    if (el) {
      requestAnimationFrame(() => {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [location.hash]);

  return (
    <div className="min-h-screen bg-[#FAFBF9] flex flex-col">
      <AboutPageHeader headerText="ABOUT US" />

      <EditorialPageHero
        eyebrow="About Bejite"
        eyebrowIcon={Compass}
        titlePrefix="Connect, Chat & Get Hired"
        titleHighlight="Faster on Bejite"
        subtitle="Bejite is an authority in job sourcing, helping employers and jobseekers find the right fit every day through direct conversations, smart talent discovery, and authentic professional networking."
        actions={[
          { label: "Get Started Free", to: "/signup", variant: "primary" },
          {
            label: "How to Use Bejite",
            hashTo: "/about#how-to-use-bejite",
            variant: "secondary",
          },
        ]}
      >
        {/* Brand showcase card */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1A3E32] via-[#1f4d3f] to-[#16730F] p-7 sm:p-10 text-white shadow-lg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-[#FFB547]/15 blur-2xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-16 left-10 h-56 w-56 rounded-full bg-emerald-300/10 blur-2xl"
          />

          <div className="relative flex flex-col md:flex-row items-center gap-8">
            <div className="flex h-28 w-28 sm:h-32 sm:w-32 shrink-0 items-center justify-center rounded-3xl bg-white/10 border border-white/15 p-4 backdrop-blur-xs">
              <img
                src="/Bejite-icon.svg"
                alt="Bejite Emblem"
                className="h-full w-full object-contain"
              />
            </div>

            <div className="flex-1 text-center md:text-left space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFB547]">
                Direct Hiring · Real Networking
              </p>
              <h2 className="text-xl sm:text-2xl font-bold leading-snug">
                Start hiring or get discovered on one unified career platform
              </h2>
              <p className="text-sm sm:text-[15px] text-emerald-50/85 leading-relaxed max-w-2xl">
                At Bejite, you have the rare opportunity to chat directly with a
                prospect, jobseeker, or employer and move from conversation to
                hire without friction. Jobseekers connect with favourite
                employers and peers to learn, share, and grow effortlessly.
              </p>
            </div>
          </div>
        </div>
      </EditorialPageHero>

      <main className="flex-1 max-w-7xl w-full mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16 space-y-16">
        {/* Value Pillars */}
        <section aria-labelledby="why-bejite-heading" className="space-y-8">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16730F]">
              Why Bejite
            </p>
            <h2
              id="why-bejite-heading"
              className="mt-2 text-2xl sm:text-3xl font-bold text-[#1A3E32] tracking-tight"
            >
              Built to remove delays between talent and opportunity
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {VALUE_PILLARS.map(({ icon: Icon, eyebrow, title, description }) => (
              <article
                key={title}
                className="group rounded-2xl border border-[#1A3E32]/10 bg-white p-6 sm:p-7 shadow-[0_2px_14px_rgba(26,62,50,0.04)] hover:border-[#16730F]/30 hover:shadow-[0_10px_28px_rgba(26,62,50,0.08)] transition-all"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#EAF4E9] text-[#16730F] border border-[#16730F]/15 group-hover:bg-[#16730F] group-hover:text-white transition-colors">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#4A635A]">
                    {eyebrow}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-[#1A3E32]">{title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4A635A]">
                  {description}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* How to Use Bejite (Hash Anchor Section) */}
        <section
          id="how-to-use-bejite"
          aria-labelledby="how-to-use-heading"
          className="scroll-mt-24 rounded-3xl border border-[#1A3E32]/10 bg-white p-6 sm:p-10 shadow-[0_4px_24px_rgba(26,62,50,0.05)] space-y-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-[#1A3E32]/10 pb-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF4E9] border border-[#16730F]/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-[#16730F] mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Step-by-Step Guide</span>
              </div>
              <h2
                id="how-to-use-heading"
                className="text-2xl sm:text-3xl font-bold text-[#1A3E32] tracking-tight"
              >
                How Bejite.com Helps You Hire &amp; Get Hired
              </h2>
              <p className="mt-2.5 text-sm sm:text-base text-[#4A635A] leading-relaxed">
                Whether you are an employer searching for your next great hire or
                a jobseeker building career momentum, getting started takes just
                a few simple steps.
              </p>
            </div>

            {/* Role filter tabs */}
            <div
              role="tablist"
              aria-label="Filter guide by role"
              className="inline-flex items-center rounded-xl bg-[#F6F8F6] border border-[#1A3E32]/10 p-1 self-start lg:self-auto"
            >
              {[
                { key: "all", label: "Both Guides" },
                { key: "employers", label: "For Employers" },
                { key: "jobseekers", label: "For Jobseekers" },
              ].map((tab) => {
                const active = guideAudience === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setGuideAudience(tab.key)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all ${
                      active
                        ? "bg-[#16730F] text-white shadow-xs"
                        : "text-[#4A635A] hover:text-[#1A3E32]"
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className={`grid grid-cols-1 gap-8 ${
              guideAudience === "all" ? "lg:grid-cols-2" : ""
            }`}
          >
            {/* Employers Track */}
            {(guideAudience === "all" || guideAudience === "employers") && (
              <div className="rounded-2xl border border-[#16730F]/20 bg-[#F6F8F6]/70 p-5 sm:p-7 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#16730F]">
                      For Employers
                    </span>
                    <h3 className="text-xl font-bold text-[#1A3E32] mt-0.5">
                      Reach the Most Job Seekers Today
                    </h3>
                  </div>
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#16730F] text-white shadow-xs">
                    <Building2 className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-4">
                  {EMPLOYER_STEPS.map(({ step, icon: Icon, title, description }) => (
                    <div
                      key={step}
                      className="rounded-xl border border-[#1A3E32]/10 bg-white p-4 sm:p-5 flex items-start gap-4 shadow-2xs"
                    >
                      <div className="flex flex-col items-center gap-1 shrink-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4E9] text-[#16730F] font-extrabold text-xs border border-[#16730F]/15">
                          {step}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-[#16730F] shrink-0" />
                          <h4 className="text-sm sm:text-base font-bold text-[#1A3E32]">
                            {title}
                          </h4>
                        </div>
                        <p className="mt-1.5 text-xs sm:text-sm text-[#4A635A] leading-relaxed">
                          {description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <InfoCallout variant="emerald" title="Free First-Step Interviews">
                  Most Bejite employers prefer online chat as their first
                  interview stage — it is fast, direct, and completely free.
                </InfoCallout>
              </div>
            )}

            {/* Jobseekers Track */}
            {(guideAudience === "all" || guideAudience === "jobseekers") && (
              <div className="rounded-2xl border border-[#1A3E32]/15 bg-[#F6F8F6]/70 p-5 sm:p-7 space-y-5">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#16730F]">
                      For Jobseekers
                    </span>
                    <h3 className="text-xl font-bold text-[#1A3E32] mt-0.5">
                      Reach the Most Employers Today
                    </h3>
                  </div>
                  <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#1A3E32] text-white shadow-xs">
                    <Briefcase className="w-5 h-5" />
                  </div>
                </div>

                <div className="space-y-4">
                  {JOBSEEKER_STEPS.map(({ step, icon: Icon, title, description }) => (
                    <div
                      key={step}
                      className="rounded-xl border border-[#1A3E32]/10 bg-white p-4 sm:p-5 flex items-start gap-4 shadow-2xs"
                    >
                      <div className="flex flex-col items-center gap-1 shrink-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#EAF4E9] text-[#16730F] font-extrabold text-xs border border-[#16730F]/15">
                          {step}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-[#16730F] shrink-0" />
                          <h4 className="text-sm sm:text-base font-bold text-[#1A3E32]">
                            {title}
                          </h4>
                        </div>
                        <p className="mt-1.5 text-xs sm:text-sm text-[#4A635A] leading-relaxed">
                          {description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <InfoCallout variant="amber" title="Pro Tip for Higher Visibility">
                  Ensure you fill in every field in your profile and CV — a
                  complete profile dramatically increases how often recruiters
                  discover and shortlist you.
                </InfoCallout>
              </div>
            )}
          </div>
        </section>

        {/* Brand Elevation Band */}
        <section
          aria-labelledby="elevate-brand-heading"
          className="rounded-3xl border border-[#1A3E32]/10 bg-white p-6 sm:p-10 shadow-[0_2px_14px_rgba(26,62,50,0.04)]"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#16730F]">
                Talent &amp; Employer Brand
              </p>
              <h2
                id="elevate-brand-heading"
                className="text-2xl sm:text-3xl font-bold text-[#1A3E32] tracking-tight"
              >
                Elevate Your Employer and Jobseeker Brand
              </h2>
              <p className="text-sm sm:text-base text-[#4A635A] leading-relaxed">
                With rich company and personal pages supported by community
                insights and employer/jobseeker reviews, Bejite helps you build
                trust, showcase your culture or career story, and deliver a
                memorable candidate experience.
              </p>
              <ul className="space-y-2.5 pt-1 text-sm text-[#1A3E32] font-medium">
                {[
                  "Build your talent brand for free with your Bejite Personal or Company Page",
                  "Give candidates and recruiters authentic insights before the first interview",
                  "Share posts, job opportunities, and milestones with your network",
                ].map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#16730F] shrink-0 mt-0.5" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-2xl bg-gradient-to-br from-[#1A3E32] to-[#16730F] p-6 sm:p-8 text-white shadow-md space-y-5">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FFB547]">
                  Ready in 2 Minutes
                </p>
                <h3 className="text-2xl font-bold leading-snug">
                  Socialize. Hire. Share in 2 minutes!
                </h3>
                <p className="text-sm text-emerald-50/85 leading-relaxed">
                  Join employers and jobseekers already connecting directly on
                  Bejite.com.
                </p>
                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Link
                    to="/signup"
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#1A3E32] hover:bg-[#EAF4E9] transition-colors"
                  >
                    <span>Get Started with Bejite</span>
                    <ArrowRight className="w-4 h-4 text-[#16730F]" />
                  </Link>
                  <Link
                    to="/teams"
                    className="inline-flex items-center justify-center rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
                  >
                    Meet Our Team
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicPageFooter />
    </div>
  );
}
