import React, { useEffect, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight, UserRound, X } from "lucide-react";

function getInitials(member) {
  if (member?.initials) return String(member.initials).trim().toUpperCase();
  const parts = String(member?.name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "BM";
  if (parts.length === 1) return parts[0].slice(0, 3).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Reusable executive biography dialog for team members.
 * Supports keyboard Escape / Arrow navigation, prev/next member browsing,
 * and Bejite connect CTA styling.
 */
export default function TeamMemberBioModal({
  member,
  onClose,
  onPrev,
  onNext,
  hasPrev = false,
  hasNext = false,
  onConnect,
}) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [member?.id]);

  useEffect(() => {
    if (!member) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose?.();
      } else if (event.key === "ArrowLeft" && hasPrev) {
        onPrev?.();
      } else if (event.key === "ArrowRight" && hasNext) {
        onNext?.();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [member, onClose, onPrev, onNext, hasPrev, hasNext]);

  if (!member) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="team-bio-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-[#1A3E32]/55 backdrop-blur-[2px] share-backdrop-enter"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white shadow-2xl border border-[#1A3E32]/10 share-sheet-enter"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Top Accent Strip */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#16730F] via-[#6B8E23] to-[#FFB547]" />

        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close biography modal"
          className="absolute top-5 right-5 z-10 inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#F3F6F3] text-[#1A3E32] hover:bg-[#16730F] hover:text-white transition-colors"
        >
          <X className="w-4 h-4" strokeWidth={2.25} />
        </button>

        <div className="p-6 sm:p-8 lg:p-10 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Portrait Column */}
          <div className="md:col-span-5">
            <div className="w-full max-w-[260px] mx-auto md:max-w-none aspect-[4/5] overflow-hidden rounded-2xl bg-[#ECF2EC] border border-[#1A3E32]/10">
              {member.image && !imageError ? (
                <img
                  src={member.image}
                  alt={member.name}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover object-top"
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
            </div>
          </div>

          {/* Bio Details Column */}
          <div className="md:col-span-7 flex flex-col h-full">
            {member.department && (
              <span className="inline-flex self-start items-center rounded-full bg-[#EAF4E9] px-3 py-1 text-[11px] font-semibold tracking-wide uppercase text-[#16730F] mb-3">
                {member.department}
              </span>
            )}

            <h2
              id="team-bio-modal-title"
              className="text-2xl sm:text-3xl font-bold text-[#1A3E32] leading-tight pr-8"
            >
              {member.name}
            </h2>

            <p className="mt-1.5 text-sm font-semibold text-[#16730F]">
              {member.role}
            </p>

            <div className="my-5 h-px w-full bg-[#1A3E32]/10" />

            <p className="text-sm sm:text-[15px] text-[#354B43] leading-relaxed">
              {member.description}
            </p>

            {member.connect && (
              <div className="mt-6 pt-5 border-t border-[#1A3E32]/10">
                <button
                  type="button"
                  onClick={() => onConnect?.(member)}
                  className="inline-flex items-center gap-2 rounded-full bg-[#16730F] px-5 py-2.5 text-xs sm:text-sm font-semibold text-white hover:bg-[#1A3E32] transition-colors shadow-sm"
                >
                  <span>{member.connect}</span>
                  <ArrowUpRight className="w-4 h-4 text-[#FFB547] shrink-0" />
                </button>
              </div>
            )}

            {/* Prev / Next Executive Bio Navigation */}
            {(hasPrev || hasNext) && (
              <div className="mt-6 pt-4 border-t border-[#1A3E32]/10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={onPrev}
                  disabled={!hasPrev}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A3E32] hover:text-[#16730F] disabled:opacity-35 transition-colors"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  disabled={!hasNext}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1A3E32] hover:text-[#16730F] disabled:opacity-35 transition-colors"
                >
                  <span>Next</span>
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
