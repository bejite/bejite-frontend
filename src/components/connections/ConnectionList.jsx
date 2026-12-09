import React from "react";
import { FaUserFriends } from "react-icons/fa";
import ConnectionCard from "./ConnectionCard";
import {
  hasActiveConnectionFilters,
  matchesConnectionFilters,
} from "../../utils/connectionSearch";

const ConnectionList = ({
  connections,
  onRemoveConnection,
  searchQuery = "",
  filters = {},
  skipLocalFilter = false,
  onClearFilters,
  onViewProfile,
  totalCount,
  variant = "connections",
  showRemoveButton = true,
  canInviteCandidate,
  hasActiveSubscription = false,
  subscriptionLoading = false,
  isCandidateInvited,
  resolvingInviteUserId = null,
  onInviteCandidate,
}) => {
  const connectionsArray = Array.isArray(connections) ? connections : [];
  const hasFilters = hasActiveConnectionFilters(searchQuery, filters);

  const filteredConnections =
    skipLocalFilter || !hasFilters
      ? connectionsArray
      : connectionsArray.filter((conn) =>
          matchesConnectionFilters(conn, { query: searchQuery, filters }),
        );

  const isFollowers = variant === "followers";

  if (filteredConnections.length === 0) {
    const emptyBaseList = (totalCount ?? connectionsArray.length) === 0 && !hasFilters;

    return (
      <div className="text-center py-8 sm:py-12 px-4 bg-gray-50/70 rounded-2xl border border-gray-100">
        <FaUserFriends className="h-12 w-12 sm:h-14 sm:w-14 text-gray-300 mx-auto mb-3" />
        <h3 className="text-base sm:text-lg font-semibold text-[#1A3E32] mb-1.5">
          {emptyBaseList
            ? isFollowers
              ? "No followers yet"
              : "No connections yet"
            : isFollowers
              ? "No matching followers found"
              : "No matching connections found"}
        </h3>
        <p className="text-sm text-gray-500 max-w-md mx-auto">
          {emptyBaseList
            ? isFollowers
              ? "People who follow your company page will appear here"
              : "Start building your network by searching for peers in your field and sending connection requests"
            : "Try searching with a different job title, state, school, skill, or clear your active filters."}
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
      {filteredConnections.map((connection) => {
        const canInvite =
          typeof canInviteCandidate === "function"
            ? Boolean(canInviteCandidate(connection))
            : false;
        const invited =
          typeof isCandidateInvited === "function"
            ? Boolean(isCandidateInvited(connection))
            : false;
        const isResolving =
          resolvingInviteUserId != null &&
          String(resolvingInviteUserId) === String(connection.id);

        return (
          <ConnectionCard
            key={connection.id}
            user={connection}
            onViewProfile={onViewProfile}
            onRemove={
              showRemoveButton && onRemoveConnection
                ? () => onRemoveConnection(connection.id, connection.name)
                : undefined
            }
            showRemoveButton={Boolean(showRemoveButton && onRemoveConnection)}
            canInvite={canInvite}
            hasActiveSubscription={hasActiveSubscription}
            subscriptionLoading={subscriptionLoading}
            isInvited={invited}
            resolvingInvite={isResolving}
            onInviteClick={onInviteCandidate}
          />
        );
      })}
    </div>
  );
};

export default ConnectionList;
