import React from "react";
import { ArrowUp } from "lucide-react";
import TeamMemberCard from "./TeamMemberCard";

/**
 * Reusable responsive grid layout for Team / Leadership cards
 * with clean spacing and optional "Back to top" pill button.
 */
export default function TeamGrid({
  members = [],
  onSelectMember,
  emptyMessage = "No team members found in this category.",
  showBackToTop = true,
}) {
  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  if (members.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-16 text-center">
        <p className="text-sm text-[#4A635A]">{emptyMessage}</p>
      </div>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 py-12 sm:py-16">
      <div className="flex flex-wrap justify-center gap-x-7 gap-y-12">
        {members.map((member) => (
          <div
            key={member.id}
            className="w-full max-w-[18rem] sm:w-[calc((100%-1.75rem)/2)] sm:max-w-none lg:w-[calc((100%-3.5rem)/3)] xl:w-[calc((100%-5.25rem)/4)]"
          >
            <TeamMemberCard
              member={member}
              onReadBio={onSelectMember}
            />
          </div>
        ))}
      </div>

      {showBackToTop && members.length > 0 && (
        <div className="mt-16 flex justify-center">
          <button
            type="button"
            onClick={handleBackToTop}
            className="inline-flex items-center gap-2 rounded-full border border-[#16730F]/25 bg-[#F6F8F6] px-5 py-2.5 text-xs sm:text-sm font-semibold text-[#16730F] hover:bg-[#16730F] hover:text-white hover:border-[#16730F] transition-colors"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </section>
  );
}
