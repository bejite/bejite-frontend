import React, { useState } from "react";
import { ChevronRight, UserRound } from "lucide-react";

function getInitials(member) {
  if (member?.initials) return String(member.initials).trim().toUpperCase();
  const parts = String(member?.name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BM";
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Reusable Meta/Microsoft-inspired executive portrait card.
 * Clean portrait frame on a soft studio backdrop, followed by crisp
 * left-aligned name, role, and circular "Read bio" action in Bejite colors.
 */
export default function TeamMemberCard({
  member,
  onReadBio,
  actionLabel = "Read bio",
}) {
  const [imageError, setImageError] = useState(false);

  const handleOpen = () => {
    onReadBio?.(member);
  };

  return (
    <article className="group flex flex-col">
      {/* Studio Portrait Frame */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label={`Read biography of ${member.name}`}
        className="relative w-full aspect-[4/5] overflow-hidden rounded-2xl bg-[#ECF2EC] border border-[#1A3E32]/8 transition-all duration-300 group-hover:border-[#16730F]/35 group-hover:shadow-[0_14px_34px_-14px_rgba(26,62,50,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#16730F] focus-visible:ring-offset-2 text-left"
      >
        {member.image && !imageError ? (
          <img
            src={member.image}
            alt={member.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 bg-gradient-to-b from-[#EFF4EF] to-[#DFE9DF] px-6 text-center">
            <div className="w-20 h-20 rounded-full bg-white/90 border border-[#16730F]/20 shadow-sm flex items-center justify-center text-[#1A3E32]">
              <UserRound className="w-9 h-9 text-[#16730F]/80" strokeWidth={1.75} />
            </div>
            <span className="inline-flex items-center rounded-full bg-[#1A3E32] px-3 py-1 text-[11px] font-semibold tracking-[0.14em] text-[#FFB547] uppercase">
              {getInitials(member)}
            </span>
          </div>
        )}

        {/* Subtle bottom accent bar that illuminates on hover */}
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-[#16730F] via-[#6B8E23] to-[#FFB547] opacity-0 group-hover:opacity-100 transition-opacity duration-300"
        />
      </button>

      {/* Clean Editorial Metadata below Portrait */}
      <div className="pt-4 flex flex-col flex-1">
        <h2 className="text-base sm:text-[17px] font-semibold text-[#1A3E32] leading-snug group-hover:text-[#16730F] transition-colors">
          {member.name}
        </h2>
        <p className="mt-0.5 text-xs sm:text-[13px] font-medium text-[#4A635A] leading-relaxed">
          {member.role}
        </p>

        <button
          type="button"
          onClick={handleOpen}
          className="mt-3 inline-flex items-center gap-2 self-start text-xs sm:text-[13px] font-semibold text-[#16730F] hover:text-[#1A3E32] transition-colors focus:outline-none focus-visible:underline"
        >
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full border border-[#16730F]/35 bg-[#EAF4E9] text-[#16730F] transition-all duration-200 group-hover:bg-[#16730F] group-hover:text-white group-hover:border-[#16730F]">
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.5} />
          </span>
          <span>{actionLabel}</span>
        </button>
      </div>
    </article>
  );
}
