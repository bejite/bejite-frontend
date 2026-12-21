import React, { useEffect, useState, useRef, useCallback } from "react";
import { API_URL } from "../../config";
import { pickAuthorProfilePhoto } from "../../utils/profileImageUtils";
import { profilePhotoUrl } from "../../utils/profilePhotoUrl";
import InterviewInviteModal from "./InterviewInviteModal";
import { useNavigate } from "react-router-dom";
import { formatDisplayPersonName, formatDisplayRole } from "../../utils/personDisplayName";
import DisplayNameWithBadge from "../DisplayNameWithBadge";
import { formatDisplayText } from "../../utils/displayFormatUtils";
import { filterAdminUsersFromSearch } from "../../utils/filterAdminUsers";
import AvailabilityStatusDot from "./AvailabilityStatusDot";
import { buildCandidateSearchParams } from "./buildCandidateSearchParams";
import Loader from "../ui/Loader";

const CandidateSearchResults = ({
  onViewProfile,
  searchCriteria = {},
  compact = false,
  enabled = true,
}) => {
  const navigate = useNavigate();
  const [candidates, setCandidates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [loadMoreError, setLoadMoreError] = useState(null);
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inviteSuccess, setInviteSuccess] = useState(false);
  const [invitedCandidateIds, setInvitedCandidateIds] = useState(() => new Set());
  const [accessBlock, setAccessBlock] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);

  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionsLoading, setSuggestionsLoading] = useState(false);
  const [suggestionsLoadingMore, setSuggestionsLoadingMore] = useState(false);
  const [suggestionsError, setSuggestionsError] = useState(null);
  const [suggestionPagination, setSuggestionPagination] = useState(null);
  const [suggestionPage, setSuggestionPage] = useState(1);

  // Refs to track and cancel duplicate requests (handles React StrictMode)
  const abortControllerRef = useRef(null);
  const requestIdRef = useRef(0);
  const suggestionAbortRef = useRef(null);
  const suggestionRequestIdRef = useRef(0);

  // Fetch already invited candidates for this employer
  useEffect(() => {
    let isCancelled = false;
    const fetchExistingInvitations = async () => {
      try {
        const token =
          localStorage.getItem("accessToken") ||
          localStorage.getItem("authToken") ||
          localStorage.getItem("token");
        if (!token) return;

        const res = await fetch(`${API_URL}/api/interview-invitations/employer`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          credentials: "include",
        });

        if (!res.ok) return;
        const resData = await res.json();
        const invitations = resData?.data || [];
        if (!isCancelled && Array.isArray(invitations)) {
          const ids = new Set(
            invitations
              .map((inv) => inv.candidate_id ?? inv.candidateId)
              .filter(Boolean)
              .map((id) => Number(id))
          );
          setInvitedCandidateIds((prev) => {
            const next = new Set(prev);
            ids.forEach((id) => next.add(id));
            return next;
          });
        }
      } catch (err) {
        console.warn("Could not fetch employer invitations:", err?.message || err);
      }
    };

    fetchExistingInvitations();
    return () => {
      isCancelled = true;
    };
  }, []);

  const formatCandidates = useCallback((candidatesData) => {
    const filtered = filterAdminUsersFromSearch(candidatesData);
    if (!Array.isArray(filtered)) {
      throw new Error("Invalid data format received from API");
    }

    return filtered.map((candidate) => {
      const bioRow = Array.isArray(candidate.user_bio)
        ? candidate.user_bio[0]
        : candidate.user_bio;
      const photoPath = pickAuthorProfilePhoto({
        profile_photo: candidate.profile_photo,
        profilePhoto: candidate.profilePhoto,
        image: bioRow?.profile_photo,
      });

      return {
        id: candidate.id,
        user_id: candidate.user_id ?? candidate.userId ?? null,
        name: formatDisplayPersonName(candidate, "Unknown User"),
        type: formatDisplayRole(candidate.role || "jobseeker"),
        role: candidate.role || "jobseeker",
        jobTitle: formatDisplayText(candidate.title) || "N/A",
        location:
          formatDisplayText(candidate.location || candidate.preferred_country) ||
          "Unknown",
        skills: candidate.skills || [],
        availability: candidate.availability || "Unknown",
        experienceYears: candidate.experience_years || 0,
        initials: `${candidate.first_name?.[0] || ""}${candidate.last_name?.[0] || ""}`,
        image: profilePhotoUrl(photoPath) ?? null,
        hasVerifiedBadge: Boolean(candidate.hasVerifiedBadge),
        first_name: candidate.first_name,
        last_name: candidate.last_name,
        isInvited: Boolean(
          candidate.is_invited ||
          candidate.isInvited ||
          candidate.has_invited ||
          candidate.has_invitation ||
          candidate.invitation_status ||
          candidate.invited
        ),
      };
    });
  }, []);

  const fetchCandidates = useCallback(
    async (pageNum, { append = false } = {}) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      abortControllerRef.current = new AbortController();
      const currentRequestId = ++requestIdRef.current;

      try {
        if (append) {
          setLoadingMore(true);
          setLoadMoreError(null);
        } else {
          setLoading(true);
          setError(null);
          setAccessBlock(null);
          setLoadMoreError(null);
        }

        const queryParams = buildCandidateSearchParams(searchCriteria, pageNum, 10);
        const token =
          localStorage.getItem("accessToken") ||
          localStorage.getItem("authToken") ||
          localStorage.getItem("token");
        const url = `${API_URL}/api/cv/employee/search?${queryParams.toString()}`;

        const response = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: token ? `Bearer ${token}` : "",
          },
          credentials: "include",
          signal: abortControllerRef.current.signal,
        });

        if (currentRequestId !== requestIdRef.current) {
          return;
        }

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));

          if (currentRequestId !== requestIdRef.current) {
            return;
          }

          console.error("API Error Response:", errorData);

          const errorCode = errorData.code;
          const errorMessage =
            errorData.message ||
            errorData.error ||
            "Something went wrong. Please try again.";

          if (response.status === 403 && errorCode === "PAYMENT_REQUIRED") {
            if (append) {
              setLoadMoreError(
                errorMessage ||
                  "You've used your free ASE quota for this month. Wait until next month or subscribe to continue.",
              );
            } else {
              setAccessBlock("free_quota");
              setError(errorMessage);
            }
            return;
          }

          if (
            response.status === 403 &&
            errorCode === "MONTHLY_FREE_QUOTA_EXHAUSTED"
          ) {
            if (append) {
              setLoadMoreError(
                errorMessage ||
                  "You've used your free ASE quota for this month. Wait until next month or subscribe to continue.",
              );
            } else {
              setAccessBlock("free_quota");
              setError(errorMessage);
            }
            return;
          }

          if (response.status === 403 && errorCode === "SEARCH_LIMIT_REACHED") {
            if (append) {
              setLoadMoreError(
                "You've used all searches included in your plan this billing period.",
              );
            } else {
              setAccessBlock("search_limit");
              setError(errorMessage);
            }
            return;
          }

          throw new Error(errorMessage);
        }

        const data = await response.json();

        if (currentRequestId !== requestIdRef.current) {
          return;
        }

        const candidatesData = data.data || data.candidates || [];
        const formatted = formatCandidates(candidatesData);
        const nextPagination = data.pagination || null;

        setPagination(nextPagination);
        setCurrentPage(pageNum);

        if (append) {
          setCandidates((prev) => {
            const existingIds = new Set(prev.map((candidate) => candidate.id));
            const newCandidates = formatted.filter(
              (candidate) => !existingIds.has(candidate.id),
            );
            return [...prev, ...newCandidates];
          });
        } else {
          setCandidates(formatted);
        }
      } catch (fetchError) {
        if (fetchError.name === "AbortError") {
          return;
        }

        console.error("Error fetching candidates:", fetchError);

        if (currentRequestId !== requestIdRef.current) {
          return;
        }

        if (append) {
          setLoadMoreError(fetchError.message);
        } else {
          setError(fetchError.message);
        }
      } finally {
        if (currentRequestId === requestIdRef.current) {
          if (append) {
            setLoadingMore(false);
          } else {
            setLoading(false);
          }
        }
      }
    },
    [formatCandidates, searchCriteria],
  );

  useEffect(() => {
    setShowSuggestions(false);
    setSuggestions([]);
    setSuggestionsError(null);
    setSuggestionPagination(null);
    setSuggestionPage(1);
    suggestionAbortRef.current?.abort();

    if (!enabled) {
      setLoading(false);
      setLoadingMore(false);
      setCandidates([]);
      setError(null);
      setLoadMoreError(null);
      setAccessBlock(null);
      setPagination(null);
      setCurrentPage(1);
      return;
    }

    const hasCriteria = Object.values(searchCriteria).some(
      (value) => String(value ?? "").trim() !== "",
    );
    if (!hasCriteria) {
      setLoading(false);
      setCandidates([]);
      setPagination(null);
      setCurrentPage(1);
      return;
    }

    setCurrentPage(1);
    fetchCandidates(1);

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [searchCriteria, enabled, fetchCandidates]);

  const isCandidateInvited = useCallback(
    (candidate) => {
      if (!candidate) return false;
      const cid = Number(candidate.id);
      return (
        invitedCandidateIds.has(cid) ||
        Boolean(candidate.isInvited || candidate.is_invited)
      );
    },
    [invitedCandidateIds],
  );

  const handleInviteClick = (candidate) => {
    setSelectedCandidate(candidate);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedCandidate(null);
  };

  const handleInviteSuccess = (invitationData) => {
    const candidateId = Number(
      invitationData?.candidate_id ??
      invitationData?.candidateId ??
      selectedCandidate?.id
    );
    if (candidateId) {
      setInvitedCandidateIds((prev) => {
        const next = new Set(prev);
        next.add(candidateId);
        return next;
      });
      setCandidates((prev) =>
        prev.map((c) =>
          Number(c.id) === candidateId ? { ...c, isInvited: true } : c
        )
      );
      setSuggestions((prev) =>
        prev.map((c) =>
          Number(c.id) === candidateId ? { ...c, isInvited: true } : c
        )
      );
    }
    setInviteSuccess(true);
    setTimeout(() => setInviteSuccess(false), 3500);
  };

  const handleLoadMore = () => {
    if (loadingMore || !pagination?.hasNext) {
      return;
    }
    fetchCandidates(currentPage + 1, { append: true });
  };

  const fetchSuggestions = useCallback(
    async (pageNum, { append = false } = {}) => {
      suggestionAbortRef.current?.abort();
      suggestionAbortRef.current = new AbortController();
      const currentRequestId = ++suggestionRequestIdRef.current;

      try {
        if (append) {
          setSuggestionsLoadingMore(true);
        } else {
          setSuggestionsLoading(true);
        }
        setSuggestionsError(null);

        const queryParams = buildCandidateSearchParams(searchCriteria, pageNum, 10, {
          matchMode: "suggestion",
        });
        const token =
          localStorage.getItem("accessToken") ||
          localStorage.getItem("authToken") ||
          localStorage.getItem("token");

        const response = await fetch(
          `${API_URL}/api/cv/employee/search?${queryParams.toString()}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: token ? `Bearer ${token}` : "",
            },
            credentials: "include",
            signal: suggestionAbortRef.current.signal,
          },
        );

        if (currentRequestId !== suggestionRequestIdRef.current) return;

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message ||
              errorData.error ||
              "Could not load suggested candidates.",
          );
        }

        const data = await response.json();
        if (currentRequestId !== suggestionRequestIdRef.current) return;

        const formatted = formatCandidates(data.data || data.candidates || []);
        setSuggestionPagination(data.pagination || null);
        setSuggestionPage(pageNum);

        if (append) {
          setSuggestions((prev) => {
            const existingIds = new Set(prev.map((candidate) => candidate.id));
            return [
              ...prev,
              ...formatted.filter((candidate) => !existingIds.has(candidate.id)),
            ];
          });
        } else {
          setSuggestions(formatted);
        }
      } catch (fetchError) {
        if (fetchError.name === "AbortError") return;
        if (currentRequestId !== suggestionRequestIdRef.current) return;
        setSuggestionsError(
          fetchError.message || "Could not load suggested candidates.",
        );
      } finally {
        if (currentRequestId === suggestionRequestIdRef.current) {
          setSuggestionsLoading(false);
          setSuggestionsLoadingMore(false);
        }
      }
    },
    [formatCandidates, searchCriteria],
  );

  const handleShowSuggestions = () => {
    setShowSuggestions(true);
    fetchSuggestions(1);
  };

  const handleHideSuggestions = () => {
    setShowSuggestions(false);
    suggestionAbortRef.current?.abort();
  };

  const handleLoadMoreSuggestions = () => {
    if (suggestionsLoadingMore || !suggestionPagination?.hasNext) return;
    fetchSuggestions(suggestionPage + 1, { append: true });
  };

  if (loading) {
    return (
      <div className={`bg-[#1A3E32] w-full flex items-center justify-center ${compact ? "px-4 py-6 rounded-none min-h-[50vh]" : "px-4 sm:px-6 py-8 rounded-2xl shadow-lg"}`}>
        <Loader
          fullscreen={false}
          description="Loading candidates..."
          textColor="text-white"
        />
      </div>
    );
  }

  if (error) {
    return (
      <SearchResultsMessage
        compact={compact}
        accessBlock={accessBlock}
        message={error}
        onUpgrade={() => navigate("/subscription-pricing")}
        onManageSubscription={() => navigate("/subscription-dashboard")}
        onPostJob={() => navigate("/employer/create-job")}
      />
    );
  }


  return (
    <div className={`bg-[#1A3E32] w-full max-w-full min-w-0 overflow-hidden ${compact ? "px-3 py-3 rounded-none min-h-full" : "px-3 sm:px-4 py-4 rounded-2xl shadow-lg"}`}>
      {inviteSuccess && (
        <div className="mb-4 p-3 bg-green-500/20 border border-green-500 rounded-lg text-green-400 text-sm text-center">
          Interview invitation sent successfully!
        </div>
      )}
      <SearchResultsHeader
        count={candidates.length}
        total={pagination?.total}
        compact={compact}
        showCount={!loading}
      />
      <div>
        {candidates.length > 0 ? (
          candidates.map((candidate) => (
            <React.Fragment key={candidate.id}>
              <CandidateProfile 
                candidate={candidate} 
                isInvited={isCandidateInvited(candidate)}
                onViewProfile={onViewProfile}
                onInvite={handleInviteClick}
                compact={compact}
              />
              <Divider compact={compact} />
            </React.Fragment>
          ))
        ) : (
          <NoCandidatesFound navigate={navigate} compact={compact} />
        )}
      </div>
      {candidates.length > 0 && pagination?.hasNext && (
        <LoadMoreSection
          compact={compact}
          loading={loadingMore}
          error={loadMoreError}
          onLoadMore={handleLoadMore}
          onUpgrade={() => navigate("/subscription-pricing")}
        />
      )}
      {showSuggestions && (
        <div className="mt-4 border-t border-[#556B1F]/60 pt-3">
          <SearchResultsHeader
            count={suggestions.length}
            total={suggestionPagination?.total}
            compact={compact}
            title="Suggestions"
            showCount={!suggestionsLoading}
          />
          {suggestionsLoading ? (
            <div className="flex justify-center py-6">
              <Loader
                fullscreen={false}
                description="Loading suggestions..."
                textColor="text-white"
              />
            </div>
          ) : suggestionsError ? (
            <p className="px-3 py-4 text-center text-sm text-red-200">{suggestionsError}</p>
          ) : suggestions.length > 0 ? (
            suggestions.map((candidate) => (
              <React.Fragment key={`suggestion-${candidate.id}`}>
                <CandidateProfile
                  candidate={candidate}
                  isInvited={isCandidateInvited(candidate)}
                  onViewProfile={onViewProfile}
                  onInvite={handleInviteClick}
                  compact={compact}
                />
                <Divider compact={compact} />
              </React.Fragment>
            ))
          ) : (
            <p className="px-3 py-4 text-center text-sm text-white/85">
              No suggested candidates found for this search.
            </p>
          )}
          {!suggestionsLoading && suggestions.length > 0 && suggestionPagination?.hasNext && (
            <LoadMoreSection
              compact={compact}
              loading={suggestionsLoadingMore}
              error={null}
              onLoadMore={handleLoadMoreSuggestions}
              onUpgrade={() => navigate("/subscription-pricing")}
            />
          )}
        </div>
      )}
      <div className="flex justify-center px-2 py-4">
        {showSuggestions ? (
          <button
            type="button"
            onClick={handleHideSuggestions}
            className="rounded-3xl border border-white/50 px-5 py-2 text-sm font-medium text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            Hide suggestions
          </button>
        ) : (
          <button
            type="button"
            onClick={handleShowSuggestions}
            className="rounded-3xl bg-[#6B8E23] hover:bg-[#556B1F] px-5 py-2 text-sm font-medium text-white transition-colors cursor-pointer"
          >
            Suggestion
          </button>
        )}
      </div>
      <InterviewInviteModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        candidate={selectedCandidate}
        isReinvite={isCandidateInvited(selectedCandidate)}
        onSuccess={handleInviteSuccess}
      />
    </div>
  );
};

const SearchResultsMessage = ({
  compact,
  accessBlock,
  message,
  onUpgrade,
  onManageSubscription,
  onPostJob,
}) => (
  <div
    className={`bg-[#1A3E32] w-full ${
      compact
        ? "px-4 py-6 rounded-none min-h-[50vh] flex items-center"
        : "px-4 sm:px-6 py-8 rounded-2xl shadow-lg"
    }`}
  >
    <div className="text-center w-full max-w-md mx-auto">
      {accessBlock === "free_quota" && (
        <>
          <MessageIcon type="info" />
          <p className="text-white text-lg font-semibold mt-4">
            Monthly free quota used
          </p>
          <p className="text-white/85 mt-2 text-sm leading-relaxed">
            {message ||
              "You've used your free ASE quota for this month. Wait until next month or subscribe to continue enjoying ASE searches."}
          </p>
          <ActionButton label="View plans" onClick={onUpgrade} primary />
        </>
      )}

      {accessBlock === "free_trial" && (
        <>
          <MessageIcon type="info" />
          <p className="text-white text-lg font-semibold mt-4">
            Monthly free quota used
          </p>
          <p className="text-white/85 mt-2 text-sm leading-relaxed">
            {message ||
              "You've used your free ASE quota for this month. Wait until next month or subscribe to continue enjoying ASE searches."}
          </p>
          <ActionButton label="View plans" onClick={onUpgrade} primary />
        </>
      )}

      {accessBlock === "search_limit" && (
        <>
          <MessageIcon type="limit" />
          <p className="text-white text-lg font-semibold mt-4">
            Monthly search limit reached
          </p>
          <p className="text-white/85 mt-2 text-sm leading-relaxed">
            You've used all searches included in your plan this billing period.
            Buy an extra search, upgrade your plan, wait until your plan renews,
            or post your job so candidates can discover it and apply.
          </p>
          <div
            className={`mt-5 flex w-full ${
              compact ? "flex-col gap-2" : "flex-col gap-2 sm:gap-3"
            }`}
          >
            <ActionButton label="Buy extra search" onClick={onUpgrade} primary />
            <ActionButton label="Post a job" onClick={onPostJob} />
            <ActionButton
              label="Manage subscription"
              onClick={onManageSubscription}
            />
          </div>
        </>
      )}

      {!accessBlock && (
        <>
          <MessageIcon type="error" />
          <p className="text-white text-lg font-semibold mt-4">
            Couldn't load candidates
          </p>
          <p className="text-white/85 mt-2 text-sm leading-relaxed">{message}</p>
        </>
      )}
    </div>
  </div>
);

const MessageIcon = ({ type }) => {
  if (type === "limit") {
    return (
      <svg
        className="w-16 h-16 mx-auto text-[#6B8E23]"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.75}
          d="M21 21l-5.197-5.197M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z"
        />
      </svg>
    );
  }

  if (type === "info") {
    return (
      <svg
        className="w-16 h-16 mx-auto text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={1.75}
          d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
    );
  }

  return (
    <svg
      className="w-16 h-16 mx-auto text-white/90"
      fill="none"
      stroke="currentColor"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={1.75}
        d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"
      />
    </svg>
  );
};

const ActionButton = ({ label, onClick, primary = false }) => (
  <button
    type="button"
    onClick={onClick}
    className={`w-full sm:w-auto px-6 py-2.5 rounded-full font-medium transition-colors ${
      primary
        ? "bg-[#6B8E23] hover:bg-[#556B1F] text-white"
        : "border border-white/40 text-white hover:bg-white/10"
    }`}
  >
    {label}
  </button>
);

const SearchResultsHeader = ({
  count,
  total,
  compact,
  title = "Search Results",
  showCount = true,
}) => (
  <div className={compact ? "px-2 py-3 border-b border-[#556B1F]/50" : "text-center p-5"}>
    <p className={`text-white font-semibold ${compact ? "text-base" : "text-[20px]"}`}>{title}</p>
    {showCount && (
      <p className={`text-white/90 ${compact ? "text-xs mt-0.5" : ""}`}>
        {typeof total === "number" && total > count
          ? `Showing ${count} of ${total} candidates`
          : `${count} candidate${count === 1 ? "" : "s"} found`}
      </p>
    )}
  </div>
);

const LoadMoreSection = ({ compact, loading, error, onLoadMore, onUpgrade }) => (
  <div className={`${compact ? "px-2 py-4" : "px-2 py-5"} text-center`}>
    {error && (
      <div className="mb-3 rounded-lg border border-red-400/40 bg-red-500/10 px-3 py-2 text-red-200 text-xs leading-relaxed">
        <p>{error}</p>
        {(error.includes("limit") || error.includes("Subscribe") || error.includes("free ASE")) && (
          <button
            type="button"
            onClick={onUpgrade}
            className="mt-2 text-[#6B8E23] hover:text-white font-medium underline"
          >
            View plans
          </button>
        )}
      </div>
    )}
    <button
      type="button"
      onClick={onLoadMore}
      disabled={loading}
      className={`rounded-3xl bg-[#6B8E23] hover:bg-[#556B1F] disabled:opacity-60 disabled:cursor-not-allowed text-white font-medium transition-colors ${
        compact ? "w-full px-4 py-2.5 text-xs" : "px-6 py-2.5 text-sm"
      }`}
    >
      {loading ? "Loading more candidates..." : "Load more candidates"}
    </button>
    <p className={`text-white/70 mt-2 ${compact ? "text-[10px]" : "text-xs"}`}>
      {/* Does not use an extra search credit */}
    </p>
  </div>
);

const NoCandidatesFound = ({ navigate, compact }) => (
  <div className={`text-center w-full min-w-0 ${compact ? "px-3 py-6" : "p-6"}`}>
    <p className={`text-white font-semibold ${compact ? "text-base" : "text-[20px]"}`}>
      No candidates found
    </p>
    <p
      className={`text-white/85 mt-3 mx-auto leading-relaxed ${
        compact ? "text-xs max-w-sm" : "text-sm max-w-lg"
      }`}
    >
      Try adjusting your search filters, or post a job so candidates can discover your
      opening and apply.
    </p>
    <div
      className={`mt-5 flex w-full max-w-md mx-auto flex-col gap-3 ${
        compact ? "text-xs" : "text-sm"
      }`}
    >
      <button
        type="button"
        onClick={() => navigate("/employer/create-job")}
        className="w-full rounded-3xl bg-[#6B8E23] hover:bg-[#556B1F] text-white font-medium px-4 py-2.5 transition-colors cursor-pointer"
      >
        Post a job
      </button>
      <button
        type="button"
        onClick={() => navigate("/activity-logs")}
        className="w-full rounded-3xl border border-white/40 text-white hover:bg-white/10 font-medium px-4 py-2.5 transition-colors cursor-pointer whitespace-normal leading-snug"
      >
        View applications in Activity Log
      </button>
    </div>
  </div>
);

const CandidateProfile = ({ candidate, isInvited = false, onViewProfile, onInvite, compact }) => (
  <div className={`min-w-0 max-w-full overflow-hidden ${compact ? "px-2 py-3" : "mt-3 px-0.5 py-2"}`}>
    <ProfileDetails
      user={candidate}
      name={candidate.name}
      type={candidate.type}
      jobTitle={candidate.jobTitle}
      location={candidate.location}
      skills={candidate.skills}
      experienceYears={candidate.experienceYears}
      initials={candidate.initials}
      image={candidate.image}
      availability={candidate.availability}
      onViewProfile={() =>
        onViewProfile(candidate.id, candidate.user_id ?? candidate.userId)
      }
      onInvite={() => onInvite(candidate)}
      isInvited={isInvited}
      compact={compact}
    />
  </div>
);

const ProfileImage = ({ initials, name, availability, image, compact }) => (
  <div className="relative shrink-0">
    <div className={`rounded-full overflow-hidden bg-[#6B8E23] flex items-center justify-center ${
      compact ? "w-12 h-12" : "w-14 h-14"
    }`}>

      {image ? (
        <img src={image} alt={`${name} profile`} className="w-full h-full object-cover" />
      ) : (
        <span className={`text-white font-bold ${compact ? "text-sm" : "text-base"}`}>{initials}</span>
      )}

    </div>

    <AvailabilityStatusDot
      availability={availability}
      compact={compact}
      className={compact ? "bottom-0 right-0" : "bottom-2 right-2"}
    />
  </div>
);


const skillLabels = (skills) => {
  const source = Array.isArray(skills)
    ? skills
    : typeof skills === "string"
      ? skills.split(/[,;\n]+/)
      : [];
  const labels = [];
  for (const raw of source) {
    const text =
      typeof raw === "string"
        ? raw
        : raw?.skill || raw?.name || raw?.label || "";
    String(formatDisplayText(text) ?? text)
      .split(/[,;\n]+/)
      .map((part) => part.trim())
      .filter(Boolean)
      .forEach((part) => labels.push(part));
  }
  return labels;
};

const ProfileDetails = ({
  user,
  name,
  type,
  jobTitle,
  location,
  skills,
  experienceYears,
  initials,
  image,
  availability,
  onViewProfile,
  onInvite,
  isInvited = false,
  compact,
}) => {
  const visibleSkills = skillLabels(skills);
  const skillLimit = compact ? 4 : 6;
  const shownSkills = visibleSkills.slice(0, skillLimit);

  return (
    <div className="w-full min-w-0 max-w-full space-y-2">
      <div className="flex items-start gap-3 min-w-0">
        <ProfileImage
          initials={initials}
          name={name}
          availability={availability}
          image={image}
          compact={compact}
        />
        <div className="min-w-0 flex-1">
          <p className={`text-white font-medium break-words ${compact ? "text-sm" : "text-[15px]"}`}>
            {compact ? (
              <DisplayNameWithBadge user={user} fallback={name} badgeSize="xs" />
            ) : (
              <>
                <strong>Name:</strong>{" "}
                <DisplayNameWithBadge user={user} fallback={name} badgeSize="xs" />
              </>
            )}
          </p>
          <p className={`text-white/80 break-words ${compact ? "text-[11px]" : "text-[12px]"}`}>
            {compact ? `${type} · ${jobTitle}` : <><strong>Type:</strong> {type}</>}
          </p>
          {!compact && (
            <p className="text-white text-[13px] font-medium break-words">
              <strong>Job Title:</strong> {jobTitle}
            </p>
          )}
          <p className={`text-white/90 break-words ${compact ? "text-[11px]" : "text-[12px]"}`}>
            {compact ? location : <><strong>Location:</strong> {location}</>}
            {experienceYears > 0
              ? compact
                ? ` · ${experienceYears} yr${experienceYears === 1 ? "" : "s"}`
                : null
              : null}
          </p>
          {!compact && experienceYears > 0 && (
            <p className="text-white text-[12px] break-words">
              <strong>Experience:</strong> {experienceYears} years
            </p>
          )}
        </div>
      </div>

      {shownSkills.length > 0 && (
        <div className="min-w-0 max-w-full">
          {!compact && (
            <p className="text-white text-[12px] font-medium"><strong>Skills:</strong></p>
          )}
          <div className="flex flex-wrap gap-1 mt-1 w-full min-w-0">
            {shownSkills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className={`max-w-full min-w-0 break-words [overflow-wrap:anywhere] bg-[#556B1F] text-white px-2 py-0.5 rounded ${compact ? "text-[10px] leading-snug" : "text-[11px] leading-snug"}`}
              >
                {skill}
              </span>
            ))}
            {visibleSkills.length > skillLimit && (
              <span className={`text-white self-center ${compact ? "text-[10px]" : "text-[11px]"}`}>
                +{visibleSkills.length - skillLimit} more
              </span>
            )}
          </div>
        </div>
      )}

      <ProfileActions
        onViewProfile={onViewProfile}
        onInvite={onInvite}
        isInvited={isInvited}
        compact={compact}
      />
    </div>
  );
};

const ProfileActions = ({ onViewProfile, onInvite, isInvited = false, compact }) => (
  <div className="flex w-full min-w-0 flex-col gap-2">
    <button
      type="button"
      onClick={onViewProfile}
      className={`w-full rounded-3xl bg-[#556B1F] hover:bg-[#6B8E23] text-white font-medium transition-colors px-3 leading-snug cursor-pointer ${compact ? "py-1.5 text-[11px]" : "py-2 text-[12px]"}`}
    >
      View CV
    </button>
    <button
      type="button"
      onClick={onInvite}
      className={`w-full rounded-3xl ${
        isInvited
          ? "bg-[#16730F] hover:bg-[#125B0C]"
          : "bg-[#6B8E23] hover:bg-[#556B1F]"
      } text-white font-medium transition-colors px-3 leading-snug whitespace-normal cursor-pointer ${compact ? "py-1.5 text-[11px]" : "py-2 text-[12px]"}`}
    >
      {isInvited ? "Reinvite for interview" : "Invite for interview"}
    </button>
  </div>
);

const Divider = ({ compact }) => (
  <div className={`bg-[#556B1F]/60 ${compact ? "h-px mx-2" : "h-1 mt-4"}`} />
);

export default CandidateSearchResults;
