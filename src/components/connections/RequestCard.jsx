import React from "react";
import { FaMapMarkerAlt, FaGraduationCap } from "react-icons/fa";
import { getAuthorProfileImageUrl } from "../../utils/profileImageUtils";
import { formatDisplayRole } from "../../utils/personDisplayName";
import DisplayNameWithBadge from "../DisplayNameWithBadge";

const RequestCard = ({
  request,
  type,
  onAccept,
  onReject,
  onCancel,
  onViewProfile,
}) => {
  const user = type === "incoming" ? request.requester : request.recipient;
  const subtitle =
    user?.jobTitle || (user?.role ? formatDisplayRole(user.role, "Member") : "");
  const locationLabel = user?.location || user?.state || null;
  const schoolLabel = user?.school || null;

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3.5 sm:p-4 bg-gray-50 border border-gray-100 rounded-xl min-w-0">
      <button
        type="button"
        onClick={() => onViewProfile?.(user?.id)}
        className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 text-left hover:opacity-90 w-full sm:w-auto flex-1 cursor-pointer"
      >
        <img
          src={getAuthorProfileImageUrl(user)}
          alt={user?.name}
          className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full object-cover ring-2 ring-white shadow-xs"
        />
        <div className="min-w-0 flex-1 space-y-0.5">
          <h3 className="font-semibold text-[#1A3E32] text-sm sm:text-base truncate hover:text-[#16730F]">
            <DisplayNameWithBadge
              user={user}
              fallback={user?.name}
              badgeSize="xs"
            />
          </h3>
          {subtitle && (
            <p className="text-xs sm:text-sm text-gray-700 truncate">
              {subtitle}
            </p>
          )}
          {(locationLabel || schoolLabel) && (
            <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-gray-500">
              {locationLabel && (
                <span className="inline-flex items-center gap-1 truncate">
                  <FaMapMarkerAlt className="h-3 w-3 text-[#16730F]/75 shrink-0" />
                  <span className="truncate">{locationLabel}</span>
                </span>
              )}
              {schoolLabel && (
                <span className="inline-flex items-center gap-1 truncate">
                  <FaGraduationCap className="h-3.5 w-3.5 text-[#16730F]/75 shrink-0" />
                  <span className="truncate">{schoolLabel}</span>
                </span>
              )}
            </div>
          )}
          <p className="text-xs text-gray-500 pt-0.5">
            {type === "incoming" ? "Wants to connect" : "Request sent"}
          </p>
        </div>
      </button>
      <div className="flex flex-col sm:flex-row gap-2 w-full sm:w-auto shrink-0">
        {type === "incoming" ? (
          <>
            <button
              type="button"
              onClick={() => onAccept(request.id, user?.name)}
              className="w-full sm:w-auto min-h-[42px] px-4 py-2 bg-[#16730F] text-white rounded-xl hover:bg-[#145a0c] transition-colors text-sm font-medium cursor-pointer"
            >
              Accept
            </button>
            <button
              type="button"
              onClick={() => onReject(request.id, user?.name)}
              className="w-full sm:w-auto min-h-[42px] px-4 py-2 text-gray-700 bg-white border border-gray-300 hover:bg-gray-100 rounded-xl transition-colors text-sm font-medium cursor-pointer"
            >
              Decline
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => onCancel(request.id, user?.name)}
            className="w-full sm:w-auto min-h-[42px] px-4 py-2 text-red-600 hover:bg-red-50 rounded-xl transition-colors text-sm font-medium border border-red-200 sm:border-transparent hover:border-red-200 cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
};

export default RequestCard;
