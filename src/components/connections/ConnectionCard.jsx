import React from "react";
import {
  FaMapMarkerAlt,
  FaGraduationCap,
  FaCalendarCheck,
  FaLock,
  FaCheckCircle,
  FaSpinner,
} from "react-icons/fa";
import { getAuthorProfileImageUrl } from "../../utils/profileImageUtils";
import { formatDisplayRole } from "../../utils/personDisplayName";
import DisplayNameWithBadge from "../DisplayNameWithBadge";

const MAX_VISIBLE_SKILLS = 3;

const ConnectionCard = ({
  user,
  onRemove,
  onViewProfile,
  showRemoveButton = false,
  canInvite = false,
  hasActiveSubscription = false,
  subscriptionLoading = false,
  isInvited = false,
  resolvingInvite = false,
  onInviteClick,
}) => {
  const skills = Array.isArray(user?.skills) ? user.skills : [];
  const visibleSkills = skills.slice(0, MAX_VISIBLE_SKILLS);
  const remainingSkillsCount = Math.max(0, skills.length - MAX_VISIBLE_SKILLS);

  const subtitleParts = [];
  if (user?.jobTitle) {
    subtitleParts.push(user.jobTitle);
    if (user?.company) subtitleParts.push(user.company);
  } else if (user?.company) {
    subtitleParts.push(user.company);
  } else if (user?.role) {
    subtitleParts.push(formatDisplayRole(user.role, "Member"));
  }
  const subtitle = subtitleParts.join(" · ");

  const locationLabel = user?.location || user?.state || null;
  const schoolLabel = user?.school || null;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3.5 sm:p-4 bg-gray-50 hover:bg-gray-100/75 border border-gray-100 hover:border-gray-200 rounded-xl transition-all min-w-0">
      <button
        type="button"
        onClick={() => onViewProfile?.(user?.id)}
        className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 text-left hover:opacity-95 w-full sm:w-auto flex-1 cursor-pointer"
      >
        <img
          src={getAuthorProfileImageUrl(user)}
          alt={user?.name || "Connection"}
          className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full object-cover ring-2 ring-white shadow-xs mt-0.5 sm:mt-0"
        />
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 min-w-0">
            <h3 className="font-semibold text-[#1A3E32] text-sm sm:text-base truncate hover:text-[#16730F] transition-colors">
              <DisplayNameWithBadge
                user={user}
                fallback={user?.name}
                badgeSize="xs"
              />
            </h3>
            {canInvite && isInvited && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 shrink-0">
                <FaCheckCircle className="h-2.5 w-2.5" />
                Invited
              </span>
            )}
          </div>

          {subtitle && (
            <p className="text-xs sm:text-sm font-medium text-gray-700 truncate">
              {subtitle}
            </p>
          )}

          {(locationLabel || schoolLabel) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
              {locationLabel && (
                <span className="inline-flex items-center gap-1 min-w-0 max-w-full">
                  <FaMapMarkerAlt className="h-3 w-3 text-[#16730F]/75 shrink-0" />
                  <span className="truncate">{locationLabel}</span>
                </span>
              )}
              {schoolLabel && (
                <span className="inline-flex items-center gap-1 min-w-0 max-w-full">
                  <FaGraduationCap className="h-3.5 w-3.5 text-[#16730F]/75 shrink-0" />
                  <span className="truncate">{schoolLabel}</span>
                </span>
              )}
            </div>
          )}

          {visibleSkills.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {visibleSkills.map((skill) => (
                <span
                  key={skill}
                  className="px-2 py-0.5 rounded-md bg-[#EAF4E9] text-[#1A3E32] text-[11px] font-medium max-w-[140px] truncate"
                >
                  {skill}
                </span>
              ))}
              {remainingSkillsCount > 0 && (
                <span className="text-[11px] font-medium text-gray-500">
                  +{remainingSkillsCount}
                </span>
              )}
            </div>
          )}
        </div>
      </button>

      {(canInvite || showRemoveButton) && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0 w-full sm:w-auto">
          {canInvite && (
            <button
              type="button"
              disabled={resolvingInvite || subscriptionLoading}
              onClick={() => onInviteClick?.(user)}
              title={
                hasActiveSubscription
                  ? isInvited
                    ? "Send another interview invitation"
                    : "Invite candidate for an interview"
                  : "Active subscription required to send interview invitations"
              }
              className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer disabled:opacity-60 ${
                hasActiveSubscription
                  ? isInvited
                    ? "border border-[#16730F] bg-white text-[#16730F] hover:bg-[#EAF4E9]"
                    : "bg-[#16730F] text-white hover:bg-[#145a0c] active:scale-95 shadow-xs"
                  : "border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
              }`}
            >
              {resolvingInvite ? (
                <>
                  <FaSpinner className="h-3.5 w-3.5 animate-spin" />
                  <span>Preparing...</span>
                </>
              ) : !hasActiveSubscription ? (
                <>
                  <FaLock className="h-3.5 w-3.5 text-amber-700" />
                  <span>Invite for Interview</span>
                </>
              ) : (
                <>
                  <FaCalendarCheck className="h-3.5 w-3.5" />
                  <span>{isInvited ? "Re-invite" : "Invite for Interview"}</span>
                </>
              )}
            </button>
          )}

          {showRemoveButton && (
            <button
              type="button"
              onClick={onRemove}
              className="w-full sm:w-auto shrink-0 px-4 py-2.5 min-h-[42px] text-red-600 hover:bg-red-50 rounded-xl transition-colors text-sm font-medium border border-red-200 sm:border-transparent hover:border-red-200 cursor-pointer"
            >
              Remove
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default ConnectionCard;
