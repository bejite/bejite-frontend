import React from "react";
import { FaUserPlus } from "react-icons/fa";
import RequestCard from "./RequestCard";
import {
  hasActiveConnectionFilters,
  matchesConnectionFilters,
} from "../../utils/connectionSearch";

const RequestList = ({
  requests,
  type,
  onAccept,
  onReject,
  onCancel,
  onViewProfile,
  totalCount,
  searchQuery = "",
  filters = {},
  onClearFilters,
}) => {
  const requestsArray = Array.isArray(requests) ? requests : [];
  const hasFilters = hasActiveConnectionFilters(searchQuery, filters);

  const visibleRequests = hasFilters
    ? requestsArray.filter((request) => {
        const person =
          type === "incoming" ? request.requester : request.recipient;
        return matchesConnectionFilters(person, { query: searchQuery, filters });
      })
    : requestsArray;

  if ((totalCount ?? requestsArray.length) === 0 && !hasFilters) {
    return (
      <div className="text-center py-8 sm:py-12 px-2">
        <FaUserPlus className="h-12 w-12 sm:h-16 sm:w-16 text-gray-300 mx-auto mb-4" />
        <h3 className="text-base sm:text-lg font-medium text-gray-600 mb-2">
          {type === "incoming" ? "No pending invitations" : "No sent requests"}
        </h3>
        <p className="text-gray-500">
          {type === "incoming"
            ? "Invitations from others will appear here"
            : "Your sent connection requests will appear here"}
        </p>
      </div>
    );
  }

  if (visibleRequests.length === 0) {
    return (
      <div className="text-center py-8 sm:py-12 px-4 bg-gray-50/70 rounded-2xl border border-gray-100">
        <FaUserPlus className="h-12 w-12 sm:h-14 sm:w-14 text-gray-300 mx-auto mb-3" />
        <h3 className="text-base sm:text-lg font-semibold text-[#1A3E32] mb-1.5">
          {hasFilters
            ? "No matching requests found"
            : "No invitations on this page"}
        </h3>
        <p className="text-gray-500 text-sm">
          {hasFilters
            ? "Try adjusting your search keywords or active filters."
            : "Try the previous page — these requests were already handled."}
        </p>
        {hasFilters && onClearFilters && (
          <button
            type="button"
            onClick={onClearFilters}
            className="mt-4 inline-flex items-center justify-center px-4 py-2 rounded-xl bg-[#16730F] text-white text-xs sm:text-sm font-semibold hover:bg-[#145a0c] transition-colors cursor-pointer"
          >
            Clear Search &amp; Filters
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {visibleRequests.map((request) => (
        <RequestCard
          key={request.id}
          request={request}
          type={type}
          onAccept={onAccept}
          onReject={onReject}
          onCancel={onCancel}
          onViewProfile={onViewProfile}
        />
      ))}
    </div>
  );
};

export default RequestList;
