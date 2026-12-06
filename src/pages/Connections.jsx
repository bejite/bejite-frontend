import React, {
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  ConnectionList,
  RequestList,
  ConnectionSearchBar,
  SubscriptionRequiredModal,
} from "../components/connections";
import InterviewInviteModal from "../components/candidate-search-page/InterviewInviteModal";
import {
  FaUserFriends,
  FaUserPlus,
  FaClock,
  FaSyncAlt,
  FaCheck,
  FaSpinner,
  FaMapMarkerAlt,
  FaGraduationCap,
  FaCrown,
  FaLock,
  FaInfoCircle,
} from "react-icons/fa";
import { toast } from "react-toastify";
import * as connectionsApi from "../services/connectionsApi";
import * as followsApi from "../services/followsApi";
import {
  getSubscriptionStatus,
  checkASEEligibility,
} from "../services/paymentApi";
import { getEmployerInterviewInvitations } from "../services/employerApi";
import { getAuthorProfileImageUrl } from "../utils/profileImageUtils";
import useSyncProfilePhoto from "../hooks/useSyncProfilePhoto";
import NewsFeedLayout from "../components/layout/NewsFeedLayout";
import {
  formatDisplayPersonName,
  formatDisplayRole,
} from "../utils/personDisplayName";
import DisplayNameWithBadge from "../components/DisplayNameWithBadge";
import { getUser, storeUser, mergeAuthUsers } from "../utils/tokenManager";
import {
  resolveRecruiterMode,
  isCorporateRecruiter,
} from "../utils/recruiterProfilePaths";
import {
  EMPTY_CONNECTION_FILTERS,
  hasActiveConnectionFilters,
  matchesConnectionFilters,
  normalizeConnectionProfile,
  mergeEnrichedProfile,
  mergeUniqueConnectionProfiles,
  extractSearchUsersArray,
} from "../utils/connectionSearch";
import {
  isRecruiterAccountRole,
  resolveRecruiterSubscription,
  canInviteConnectionCandidate,
} from "../utils/recruiterSubscription";
import axiosInstance from "../utils/axiosInstance";
import { updateUser } from "../features/auth/authSlice";
import Loader from "../components/ui/Loader";

const shuffleArray = (arr) => {
  const shuffled = [...arr];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const formatUserName = (user) => formatDisplayPersonName(user, "Unknown User");

const toNormalizedUser = (rawUser, extra = {}) =>
  normalizeConnectionProfile(rawUser, {
    ...extra,
    formatName: formatUserName,
  });

const applyCachedEnrichment = (user, enrichedMap) => {
  if (!user) return user;
  const idKey = String(user.id);
  const fromState = enrichedMap?.[idKey];
  if (fromState) {
    return mergeEnrichedProfile(user, fromState);
  }
  const cached = connectionsApi.getCachedEnrichedProfile(idKey);
  if (cached) {
    return mergeEnrichedProfile(user, cached);
  }
  return user;
};

const followersListState = (followersRes, fallbackPage, fallbackLimit) => {
  const rawUsers = extractSearchUsersArray(followersRes);
  const normalized = mergeUniqueConnectionProfiles([
    rawUsers
      .map((u) => toNormalizedUser(u, { connectedAt: u.followedAt }))
      .filter(Boolean),
  ]);
  const pagination = followersRes?.pagination;
  return {
    users: normalized,
    meta: {
      total: pagination?.total ?? normalized.length,
      pages: pagination?.pages ?? 1,
      page: pagination?.page ?? fallbackPage,
      limit: pagination?.limit ?? fallbackLimit,
    },
  };
};

const MAX_VISIBLE_SKILLS = 3;

const Connections = () => {
  useSyncProfilePhoto();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const reduxUser = useSelector((state) => state.auth?.user);
  const currentUser = useMemo(() => reduxUser || getUser(), [reduxUser]);

  const isRecruiterViewer = useMemo(
    () => isRecruiterAccountRole(currentUser),
    [currentUser],
  );
  const [isCorporateViewer, setIsCorporateViewer] = useState(() =>
    isCorporateRecruiter(currentUser),
  );

  const DEFAULT_PAGE_SIZE = 20;
  const [activeTab, setActiveTab] = useState(
    isCorporateRecruiter(currentUser) ? "followers" : "network",
  );

  // Network / Followers data + unfiltered baseline cache for multi-field search
  const [connections, setConnections] = useState([]);
  const [baselineNetworkUsers, setBaselineNetworkUsers] = useState([]);
  const [enrichedProfilesById, setEnrichedProfilesById] = useState({});
  const enrichedRequestedRef = useRef(new Set());
  const fullBaselineFetchedRef = useRef(false);

  // Requests & Discovery data
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [outgoingRequests, setOutgoingRequests] = useState([]);
  const [discoverableUsers, setDiscoverableUsers] = useState([]);
  const [peopleSearchResults, setPeopleSearchResults] = useState(null);
  const [peopleSearchLoading, setPeopleSearchLoading] = useState(false);

  // Loading & UI state
  const [loading, setLoading] = useState(true);
  const [networkLoading, setNetworkLoading] = useState(false);
  const [peopleLoading, setPeopleLoading] = useState(false);
  const [peopleRefreshing, setPeopleRefreshing] = useState(false);
  const [peopleHasMore, setPeopleHasMore] = useState(true);
  const [connectingUserIds, setConnectingUserIds] = useState({});

  // Multi-criteria search & filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState(() => ({ ...EMPTY_CONNECTION_FILTERS }));
  const [debouncedSearch, setDebouncedSearch] = useState(() => ({
    query: "",
    filters: { ...EMPTY_CONNECTION_FILTERS },
  }));

  // Pagination state
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [networkPage, setNetworkPage] = useState(1);
  const [invitationsPage, setInvitationsPage] = useState(1);
  const [sentPage, setSentPage] = useState(1);
  const [peoplePage, setPeoplePage] = useState(1);
  const [networkMeta, setNetworkMeta] = useState({
    total: 0,
    pages: 1,
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
  });
  const [incomingMeta, setIncomingMeta] = useState({
    total: 0,
    pages: 1,
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
  });
  const [outgoingMeta, setOutgoingMeta] = useState({
    total: 0,
    pages: 1,
    page: 1,
    limit: DEFAULT_PAGE_SIZE,
  });

  // Recruiter subscription + interview invitation state
  const [subscriptionInfo, setSubscriptionInfo] = useState({
    hasActiveSubscription: false,
    planType: null,
    planName: null,
    statusLabel: "No active subscription",
  });
  const [subscriptionLoading, setSubscriptionLoading] = useState(false);
  const [invitedCandidateKeys, setInvitedCandidateKeys] = useState(
    () => new Set(),
  );
  const [resolvingInviteUserId, setResolvingInviteUserId] = useState(null);
  const [inviteModalCandidate, setInviteModalCandidate] = useState(null);
  const [subscriptionGateCandidate, setSubscriptionGateCandidate] =
    useState(null);

  const tabContentRef = useRef(null);
  const [networkReady, setNetworkReady] = useState(false);
  const networkRequestIdRef = useRef(0);
  const peopleSearchRequestIdRef = useRef(0);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  const hasActiveSearch = useMemo(
    () => hasActiveConnectionFilters(searchQuery, filters),
    [searchQuery, filters],
  );
  const hasDebouncedSearch = useMemo(
    () =>
      hasActiveConnectionFilters(debouncedSearch.query, debouncedSearch.filters),
    [debouncedSearch],
  );

  // Debounce search query and structured filters together
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch({
        query: searchQuery.trim(),
        filters: {
          jobTitle: filters.jobTitle.trim(),
          state: filters.state.trim(),
          school: filters.school.trim(),
          skill: filters.skill.trim(),
        },
      });
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, filters]);

  const handleFilterChange = useCallback((key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  }, []);

  const handleClearSearchAndFilters = useCallback(() => {
    setSearchQuery("");
    setFilters({ ...EMPTY_CONNECTION_FILTERS });
  }, []);

  /**
   * Lazily enrich profile/CV metadata (job title, state, school, skills) in small
   * concurrent batches, cached per userId so repeated visits stay instant.
   */
  const enrichUsersInBackground = useCallback((usersList, maxBatch = 35) => {
    if (!Array.isArray(usersList) || usersList.length === 0) return;

    const pendingIds = [];
    for (const user of usersList) {
      if (!user?.id || user.isEnriched) continue;
      const key = String(user.id);
      if (enrichedRequestedRef.current.has(key)) continue;
      const cached = connectionsApi.getCachedEnrichedProfile(key);
      if (cached !== undefined) {
        enrichedRequestedRef.current.add(key);
        if (cached) {
          setEnrichedProfilesById((prev) =>
            prev[key] ? prev : { ...prev, [key]: cached },
          );
        }
        continue;
      }
      enrichedRequestedRef.current.add(key);
      pendingIds.push(key);
      if (pendingIds.length >= maxBatch) break;
    }

    if (pendingIds.length === 0) return;

    const CONCURRENCY = 4;
    let cursor = 0;

    const runWorker = async () => {
      while (cursor < pendingIds.length && isMountedRef.current) {
        const userId = pendingIds[cursor];
        cursor += 1;
        const fullProfile =
          await connectionsApi.enrichUserProfileForSearch(userId);
        if (!isMountedRef.current) return;
        if (fullProfile) {
          setEnrichedProfilesById((prev) => ({
            ...prev,
            [userId]: fullProfile,
          }));
        }
      }
    };

    const workerCount = Math.min(CONCURRENCY, pendingIds.length);
    for (let i = 0; i < workerCount; i += 1) {
      runWorker();
    }
  }, []);

  const mergeIntoBaseline = useCallback((users) => {
    if (!Array.isArray(users) || users.length === 0) return;
    setBaselineNetworkUsers((prev) =>
      mergeUniqueConnectionProfiles([prev, users]),
    );
  }, []);

  const applyNetworkResponse = useCallback(
    (connectionsRes, page, limit, { updateBaseline = false } = {}) => {
      const rawArray = extractSearchUsersArray(connectionsRes);
      const transformedConnections = rawArray
        .map((conn) =>
          toNormalizedUser(conn?.user ? conn.user : conn, {
            connectedAt: conn?.connectedAt,
          }),
        )
        .filter(Boolean);

      setConnections(transformedConnections);
      if (updateBaseline) {
        mergeIntoBaseline(transformedConnections);
      }
      enrichUsersInBackground(transformedConnections);

      setNetworkMeta(
        connectionsRes?.pagination || {
          total: transformedConnections.length,
          pages: 1,
          page,
          limit,
        },
      );
      return transformedConnections;
    },
    [mergeIntoBaseline, enrichUsersInBackground],
  );

  const transformIncoming = useCallback(
    (incomingRes, page = invitationsPage) => {
      const incomingArray = incomingRes?.requests || incomingRes || [];
      const transformedIncoming = Array.isArray(incomingArray)
        ? incomingArray.map((req) => ({
            id: req.id,
            requester:
              toNormalizedUser(req.fromUser) || {
                id: req.fromUser?.id,
                name: formatUserName(req.fromUser),
              },
            createdAt: req.createdAt,
          }))
        : [];

      setIncomingRequests(transformedIncoming);
      setIncomingMeta(
        incomingRes?.pagination || {
          total: transformedIncoming.length,
          pages: 1,
          page,
          limit: pageSize,
        },
      );
      return transformedIncoming;
    },
    [invitationsPage, pageSize],
  );

  const transformOutgoing = useCallback(
    (outgoingRes, page = sentPage) => {
      const outgoingArray = outgoingRes?.requests || outgoingRes || [];
      const transformedOutgoing = Array.isArray(outgoingArray)
        ? outgoingArray.map((req) => ({
            id: req.id,
            recipient:
              toNormalizedUser(req.toUser) || {
                id: req.toUser?.id,
                name: formatUserName(req.toUser),
              },
            createdAt: req.createdAt,
          }))
        : [];

      setOutgoingRequests(transformedOutgoing);
      setOutgoingMeta(
        outgoingRes?.pagination || {
          total: transformedOutgoing.length,
          pages: 1,
          page,
          limit: pageSize,
        },
      );
      return transformedOutgoing;
    },
    [sentPage, pageSize],
  );

  const applySecondaryResponses = useCallback(
    (incomingRes, outgoingRes, discoverRes) => {
      transformIncoming(incomingRes);
      transformOutgoing(outgoingRes);

      const usersArray = extractSearchUsersArray(discoverRes);
      const transformedUsers = usersArray
        .map((u) => toNormalizedUser(u))
        .filter(Boolean);

      setDiscoverableUsers(shuffleArray(transformedUsers));
      enrichUsersInBackground(transformedUsers, 20);
      setPeopleHasMore(transformedUsers.length >= pageSize);
    },
    [transformIncoming, transformOutgoing, pageSize, enrichUsersInBackground],
  );

  const fetchDiscoverableUsers = useCallback(
    async (page = 1, limit = pageSize, isAutoReplenish = false) => {
      if (!isAutoReplenish) {
        setPeopleLoading(true);
      }
      try {
        const offset = Math.max(0, (page - 1) * limit);
        const discoverRes = await connectionsApi.discoverUsers(limit, offset);
        const usersArray = extractSearchUsersArray(discoverRes);
        const transformedUsers = usersArray
          .map((u) => toNormalizedUser(u))
          .filter(Boolean);

        if (transformedUsers.length === 0 && page > 1) {
          const resetRes = await connectionsApi.discoverUsers(limit, 0);
          const resetArray = extractSearchUsersArray(resetRes);
          const resetTransformed = resetArray
            .map((u) => toNormalizedUser(u))
            .filter(Boolean);
          setDiscoverableUsers(shuffleArray(resetTransformed));
          enrichUsersInBackground(resetTransformed, 20);
          setPeoplePage(1);
          setPeopleHasMore(resetTransformed.length >= limit);
          return resetTransformed;
        }

        if (isAutoReplenish) {
          setDiscoverableUsers((prev) => {
            const existingIds = new Set(prev.map((u) => String(u.id)));
            const newUsers = transformedUsers.filter(
              (u) => !existingIds.has(String(u.id)),
            );
            return [...prev, ...newUsers];
          });
        } else {
          setDiscoverableUsers(shuffleArray(transformedUsers));
        }

        enrichUsersInBackground(transformedUsers, 20);
        setPeopleHasMore(transformedUsers.length >= limit);
        return transformedUsers;
      } catch (error) {
        console.error("Error fetching discoverable users:", error);
        toast.error("Failed to load suggested professionals");
        return [];
      } finally {
        setPeopleLoading(false);
        setPeopleRefreshing(false);
      }
    },
    [pageSize, enrichUsersInBackground],
  );

  const handleRefreshDiscover = useCallback(async () => {
    setPeopleRefreshing(true);
    setPeoplePage(1);
    await fetchDiscoverableUsers(1, pageSize, false);
    toast.info("Refreshed people suggestions");
  }, [fetchDiscoverableUsers, pageSize]);

  const handlePeoplePageChange = useCallback(
    (newPage) => {
      setPeoplePage(newPage);
      fetchDiscoverableUsers(newPage, pageSize, false);
    },
    [fetchDiscoverableUsers, pageSize],
  );

  const refreshIncomingPage = useCallback(
    async (preferredPage = invitationsPage) => {
      let page = Math.max(1, preferredPage);
      let incomingRes = await connectionsApi.getIncomingRequests(
        page,
        pageSize,
      );
      let rows = transformIncoming(incomingRes, page);
      const pages = Math.max(1, incomingRes?.pagination?.pages || 1);

      if (rows.length === 0 && page > 1) {
        page = Math.max(1, Math.min(page - 1, pages));
        incomingRes = await connectionsApi.getIncomingRequests(page, pageSize);
        rows = transformIncoming(incomingRes, page);
      }

      if (page !== invitationsPage) {
        setInvitationsPage(page);
      }
      return rows;
    },
    [invitationsPage, pageSize, transformIncoming],
  );

  const refreshOutgoingPage = useCallback(
    async (preferredPage = sentPage) => {
      let page = Math.max(1, preferredPage);
      let outgoingRes = await connectionsApi.getOutgoingRequests(
        page,
        pageSize,
      );
      let rows = transformOutgoing(outgoingRes, page);
      const pages = Math.max(1, outgoingRes?.pagination?.pages || 1);

      if (rows.length === 0 && page > 1) {
        page = Math.max(1, Math.min(page - 1, pages));
        outgoingRes = await connectionsApi.getOutgoingRequests(page, pageSize);
        rows = transformOutgoing(outgoingRes, page);
      }

      if (page !== sentPage) {
        setSentPage(page);
      }
      return rows;
    },
    [sentPage, pageSize, transformOutgoing],
  );

  const refreshNetworkFirstPage = useCallback(async () => {
    try {
      const connectionsRes = await connectionsApi.getConnections(
        networkPage,
        pageSize,
        debouncedSearch.query,
        debouncedSearch.filters,
      );
      applyNetworkResponse(connectionsRes, networkPage, pageSize, {
        updateBaseline: !hasDebouncedSearch,
      });
    } catch (error) {
      console.error("Error refreshing network after accept:", error);
    }
  }, [
    networkPage,
    pageSize,
    debouncedSearch,
    hasDebouncedSearch,
    applyNetworkResponse,
  ]);

  // Load recruiter subscription status & prior sent interview invitations
  useEffect(() => {
    if (!isRecruiterViewer) return undefined;

    let cancelled = false;
    (async () => {
      setSubscriptionLoading(true);
      try {
        const [statusRes, eligRes, invitationsRes] = await Promise.all([
          getSubscriptionStatus().catch(() => null),
          checkASEEligibility().catch(() => null),
          getEmployerInterviewInvitations().catch(() => null),
        ]);

        if (cancelled) return;

        setSubscriptionInfo(resolveRecruiterSubscription(statusRes, eligRes));

        const invList = invitationsRes?.data || invitationsRes?.invitations || [];
        if (Array.isArray(invList)) {
          const keys = new Set();
          for (const inv of invList) {
            const cId = inv.candidate_id ?? inv.candidateId;
            const uId = inv.candidate_user_id ?? inv.user_id ?? inv.userId;
            if (cId != null && cId !== "") keys.add(String(cId));
            if (uId != null && uId !== "") keys.add(String(uId));
          }
          setInvitedCandidateKeys(keys);
        }
      } finally {
        if (!cancelled) setSubscriptionLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isRecruiterViewer]);

  // First visit bootstrap
  useEffect(() => {
    let cancelled = false;

    (async () => {
      setLoading(true);
      try {
        let corporate = isCorporateRecruiter(getUser() || currentUser);
        const localUser = getUser() || currentUser || {};
        const role = String(localUser?.role || "").toLowerCase();

        if (role === "recruiter" && resolveRecruiterMode(localUser) == null) {
          try {
            const { data } = await axiosInstance.get("/auth/me");
            const me = data?.user;
            if (me && !cancelled) {
              const merged = mergeAuthUsers(localUser, me);
              storeUser(merged);
              dispatch(updateUser({ mode: me.mode ?? null }));
              corporate = isCorporateRecruiter(merged);
            }
          } catch (meError) {
            console.warn("Failed to resolve recruiter mode:", meError);
          }
        }

        if (!cancelled) {
          setIsCorporateViewer(corporate);
          if (corporate) setActiveTab("followers");
        }

        if (corporate) {
          const followersRes = await followsApi.getMyFollowers(1, pageSize, "");
          if (cancelled) return;
          const { users, meta } = followersListState(followersRes, 1, pageSize);
          setConnections(users);
          mergeIntoBaseline(users);
          enrichUsersInBackground(users);
          setNetworkMeta(meta);
          setNetworkReady(true);
          return;
        }

        const [connectionsRes, incomingRes, outgoingRes, discoverRes] =
          await Promise.all([
            connectionsApi.getConnections(1, pageSize, ""),
            connectionsApi.getIncomingRequests(1, pageSize),
            connectionsApi.getOutgoingRequests(1, pageSize),
            connectionsApi.discoverUsers(pageSize, 0),
          ]);
        if (cancelled) return;
        applyNetworkResponse(connectionsRes, 1, pageSize, {
          updateBaseline: true,
        });
        applySecondaryResponses(incomingRes, outgoingRes, discoverRes);
        setNetworkReady(true);
      } catch (error) {
        if (cancelled) return;
        console.error("Error loading connections data:", error);
        toast.error(
          isCorporateRecruiter(getUser())
            ? "Failed to load followers"
            : "Failed to load connections data",
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount-only bootstrap
  }, []);

  // My Network / Followers search & pagination
  useEffect(() => {
    if (!networkReady) return undefined;

    let cancelled = false;
    const requestId = ++networkRequestIdRef.current;

    (async () => {
      setNetworkLoading(true);
      try {
        // When user searches and we haven't fetched broader unfiltered connections yet,
        // pull up to 50 once so multi-field search (title/state/school/skills) covers
        // connections even if the backend query only matches names.
        if (
          hasDebouncedSearch &&
          !fullBaselineFetchedRef.current &&
          networkMeta.total > baselineNetworkUsers.length
        ) {
          fullBaselineFetchedRef.current = true;
          try {
            const broadRes = isCorporateViewer
              ? await followsApi.getMyFollowers(1, 50, "")
              : await connectionsApi.getConnections(1, 50, "");
            if (!cancelled) {
              const broadUsers = isCorporateViewer
                ? followersListState(broadRes, 1, 50).users
                : extractSearchUsersArray(broadRes)
                    .map((conn) =>
                      toNormalizedUser(conn?.user ? conn.user : conn, {
                        connectedAt: conn?.connectedAt,
                      }),
                    )
                    .filter(Boolean);
              mergeIntoBaseline(broadUsers);
              enrichUsersInBackground(broadUsers, 50);
            }
          } catch {
            // Non-fatal; continue with already loaded baseline
          }
        }

        if (isCorporateViewer) {
          const followersRes = await followsApi.getMyFollowers(
            networkPage,
            pageSize,
            debouncedSearch.query,
            debouncedSearch.filters,
          );
          if (cancelled || requestId !== networkRequestIdRef.current) return;
          const { users, meta } = followersListState(
            followersRes,
            networkPage,
            pageSize,
          );
          setConnections(users);
          if (!hasDebouncedSearch) {
            mergeIntoBaseline(users);
          }
          enrichUsersInBackground(users);
          setNetworkMeta(meta);
          return;
        }

        const connectionsRes = await connectionsApi.getConnections(
          networkPage,
          pageSize,
          debouncedSearch.query,
          debouncedSearch.filters,
        );
        if (cancelled || requestId !== networkRequestIdRef.current) return;
        applyNetworkResponse(connectionsRes, networkPage, pageSize, {
          updateBaseline: !hasDebouncedSearch,
        });
      } catch (error) {
        if (cancelled || requestId !== networkRequestIdRef.current) return;
        console.error("Error loading network connections:", error);
        toast.error(
          isCorporateViewer
            ? "Failed to load followers"
            : "Failed to load connections",
        );
      } finally {
        if (!cancelled && requestId === networkRequestIdRef.current) {
          setNetworkLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    networkReady,
    networkPage,
    pageSize,
    debouncedSearch,
    hasDebouncedSearch,
    applyNetworkResponse,
    isCorporateViewer,
    mergeIntoBaseline,
    enrichUsersInBackground,
    networkMeta.total,
    baselineNetworkUsers.length,
  ]);

  // Invitations / Sent page changes
  useEffect(() => {
    if (!networkReady || isCorporateViewer) return undefined;

    let cancelled = false;

    (async () => {
      try {
        const [incomingRes, outgoingRes] = await Promise.all([
          connectionsApi.getIncomingRequests(invitationsPage, pageSize),
          connectionsApi.getOutgoingRequests(sentPage, pageSize),
        ]);
        if (cancelled) return;
        transformIncoming(incomingRes);
        transformOutgoing(outgoingRes);
      } catch (error) {
        if (cancelled) return;
        console.error("Error loading requests data:", error);
        toast.error("Failed to load requests data");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    networkReady,
    invitationsPage,
    sentPage,
    pageSize,
    transformIncoming,
    transformOutgoing,
    isCorporateViewer,
  ]);

  useEffect(() => {
    if (loading || networkLoading || peopleLoading) return;
    tabContentRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
    window.scrollTo({ top: 0, left: 0, behavior: "smooth" });
  }, [
    networkPage,
    invitationsPage,
    sentPage,
    peoplePage,
    loading,
    networkLoading,
    peopleLoading,
  ]);

  // People Discovery multi-source search (ONLY when on People tab and searching)
  useEffect(() => {
    if (isCorporateViewer || activeTab !== "people") {
      return undefined;
    }

    if (!hasDebouncedSearch) {
      setPeopleSearchResults(null);
      setPeopleSearchLoading(false);
      return undefined;
    }

    let cancelled = false;
    const requestId = ++peopleSearchRequestIdRef.current;

    (async () => {
      setPeopleSearchLoading(true);
      try {
        const [usersRes, candidatesRes] = await Promise.allSettled([
          connectionsApi.searchUsers(
            debouncedSearch.query,
            pageSize,
            0,
            debouncedSearch.filters,
          ),
          connectionsApi.searchCandidatesForConnections({
            query: debouncedSearch.query,
            filters: debouncedSearch.filters,
            page: 1,
            limit: pageSize,
          }),
        ]);

        if (cancelled || requestId !== peopleSearchRequestIdRef.current) return;

        const connectionSearchUsers =
          usersRes.status === "fulfilled"
            ? extractSearchUsersArray(usersRes.value)
                .map((u) => toNormalizedUser(u))
                .filter(Boolean)
            : [];

        const candidateSearchUsers =
          candidatesRes.status === "fulfilled" &&
          Array.isArray(candidatesRes.value?.users)
            ? candidatesRes.value.users
            : [];

        const combined = mergeUniqueConnectionProfiles([
          candidateSearchUsers,
          connectionSearchUsers,
        ]).filter(
          (user) =>
            currentUser?.id == null ||
            String(user.id) !== String(currentUser.id),
        );

        setPeopleSearchResults(combined);
        enrichUsersInBackground(combined, 25);
      } catch (error) {
        if (cancelled || requestId !== peopleSearchRequestIdRef.current) return;
        console.error("Error searching people:", error);
        toast.error("Failed to search for people");
        setPeopleSearchResults([]);
      } finally {
        if (!cancelled && requestId === peopleSearchRequestIdRef.current) {
          setPeopleSearchLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    isCorporateViewer,
    activeTab,
    debouncedSearch,
    hasDebouncedSearch,
    pageSize,
    currentUser?.id,
    enrichUsersInBackground,
  ]);

  useEffect(() => {
    setNetworkPage((prev) => (prev === 1 ? prev : 1));
  }, [debouncedSearch]);

  useEffect(() => {
    setNetworkPage(1);
    setInvitationsPage(1);
    setSentPage(1);
    setPeoplePage(1);
    if (networkReady && !isCorporateViewer) {
      fetchDiscoverableUsers(1, pageSize, false);
    }
  }, [pageSize, networkReady, isCorporateViewer, fetchDiscoverableUsers]);

  // Derived enriched lists & multi-criteria filtering
  const enrichedConnections = useMemo(
    () =>
      connections.map((u) => applyCachedEnrichment(u, enrichedProfilesById)),
    [connections, enrichedProfilesById],
  );

  const enrichedBaselineNetwork = useMemo(
    () =>
      baselineNetworkUsers.map((u) =>
        applyCachedEnrichment(u, enrichedProfilesById),
      ),
    [baselineNetworkUsers, enrichedProfilesById],
  );

  const visibleNetworkConnections = useMemo(() => {
    if (!hasActiveSearch) {
      return enrichedConnections;
    }

    const criteria = { query: searchQuery, filters };

    const localBaselineMatches = enrichedBaselineNetwork.filter((user) =>
      matchesConnectionFilters(user, criteria),
    );

    const backendFiltered = enrichedConnections.filter((user) => {
      // Keep unenriched backend search hits temporarily until profile metadata arrives;
      // once enriched or carrying structured fields, enforce full multi-field matching.
      const hasMetadata = Boolean(
        user.isEnriched ||
          user.jobTitle ||
          user.location ||
          user.state ||
          user.school ||
          (user.skills && user.skills.length > 0),
      );
      if (!hasMetadata) return true;
      return matchesConnectionFilters(user, criteria);
    });

    return mergeUniqueConnectionProfiles([
      localBaselineMatches,
      backendFiltered,
    ]);
  }, [
    hasActiveSearch,
    enrichedConnections,
    enrichedBaselineNetwork,
    searchQuery,
    filters,
  ]);

  const enrichedDiscoverableUsers = useMemo(
    () =>
      discoverableUsers.map((u) =>
        applyCachedEnrichment(u, enrichedProfilesById),
      ),
    [discoverableUsers, enrichedProfilesById],
  );

  const visiblePeopleUsers = useMemo(() => {
    if (!hasActiveSearch) {
      return enrichedDiscoverableUsers;
    }

    const criteria = { query: searchQuery, filters };
    const enrichedApiHits = (peopleSearchResults || []).map((u) =>
      applyCachedEnrichment(u, enrichedProfilesById),
    );

    const matchingDiscoverable = enrichedDiscoverableUsers.filter((u) =>
      matchesConnectionFilters(u, criteria),
    );

    const filteredApiHits = enrichedApiHits.filter((user) => {
      const hasMetadata = Boolean(
        user.isEnriched ||
          user.jobTitle ||
          user.location ||
          user.state ||
          user.school ||
          (user.skills && user.skills.length > 0),
      );
      if (!hasMetadata) return true;
      return matchesConnectionFilters(user, criteria);
    });

    return mergeUniqueConnectionProfiles([
      filteredApiHits,
      matchingDiscoverable,
    ]);
  }, [
    hasActiveSearch,
    enrichedDiscoverableUsers,
    peopleSearchResults,
    enrichedProfilesById,
    searchQuery,
    filters,
  ]);

  const connectedUserIdSet = useMemo(() => {
    const set = new Set();
    for (const user of baselineNetworkUsers) {
      if (user?.id != null) set.add(String(user.id));
    }
    for (const user of connections) {
      if (user?.id != null) set.add(String(user.id));
    }
    return set;
  }, [baselineNetworkUsers, connections]);

  const outgoingUserIdSet = useMemo(() => {
    const set = new Set();
    for (const req of outgoingRequests) {
      const id = req?.recipient?.id;
      if (id != null) set.add(String(id));
    }
    return set;
  }, [outgoingRequests]);

  // Strict recruiter interview invite rules:
  // Only candidates searched out from the recruiter's own connections/followers
  const canInviteCandidate = useCallback(
    (targetUser) =>
      canInviteConnectionCandidate({
        viewerIsRecruiter: isRecruiterViewer,
        viewerUserId: currentUser?.id,
        isFromConnections:
          activeTab === "network" || activeTab === "followers",
        hasActiveSearch,
        targetUser,
      }),
    [isRecruiterViewer, currentUser?.id, activeTab, hasActiveSearch],
  );

  const isCandidateInvited = useCallback(
    (candidate) => {
      if (!candidate) return false;
      if (
        candidate.candidateId != null &&
        invitedCandidateKeys.has(String(candidate.candidateId))
      ) {
        return true;
      }
      return (
        candidate.id != null && invitedCandidateKeys.has(String(candidate.id))
      );
    },
    [invitedCandidateKeys],
  );

  const handleInviteCandidate = useCallback(
    async (candidate) => {
      if (!canInviteCandidate(candidate)) {
        toast.info(
          "You can only invite candidates searched from your connections.",
        );
        return;
      }

      if (!subscriptionInfo.hasActiveSubscription) {
        setSubscriptionGateCandidate(candidate);
        return;
      }

      setResolvingInviteUserId(candidate.id);
      try {
        const resolvedCandidateId =
          await connectionsApi.resolveCandidateIdForUser(candidate);

        if (!isMountedRef.current) return;

        const initials = `${
          candidate.firstName?.[0] || candidate.name?.[0] || ""
        }${candidate.lastName?.[0] || ""}`.toUpperCase();

        setInviteModalCandidate({
          id: resolvedCandidateId ?? candidate.id,
          user_id: candidate.id,
          name: candidate.name,
          jobTitle: candidate.jobTitle || "",
          location: candidate.location || candidate.state || "",
          initials: initials || "?",
        });
      } catch (error) {
        console.error("Error preparing interview invitation:", error);
        toast.error("Could not prepare interview invitation. Please try again.");
      } finally {
        if (isMountedRef.current) {
          setResolvingInviteUserId(null);
        }
      }
    },
    [canInviteCandidate, subscriptionInfo.hasActiveSubscription],
  );

  const handleInterviewInviteSuccess = useCallback(() => {
    if (inviteModalCandidate) {
      setInvitedCandidateKeys((prev) => {
        const next = new Set(prev);
        if (inviteModalCandidate.id != null) {
          next.add(String(inviteModalCandidate.id));
        }
        if (inviteModalCandidate.user_id != null) {
          next.add(String(inviteModalCandidate.user_id));
        }
        return next;
      });
      toast.success(
        `Interview invitation sent to ${inviteModalCandidate.name}!`,
      );
    }
  }, [inviteModalCandidate]);

  const handleAcceptRequest = async (requestId, requesterName) => {
    try {
      await connectionsApi.acceptConnectionRequest(requestId);
      toast.success(`Connected with ${requesterName}!`);
      await refreshIncomingPage(invitationsPage);
      await refreshNetworkFirstPage();
    } catch (error) {
      console.error("Error accepting request:", error);
      toast.error("Failed to accept connection request");
    }
  };

  const handleRejectRequest = async (requestId, requesterName) => {
    try {
      await connectionsApi.rejectConnectionRequest(requestId);
      toast.success(`Declined request from ${requesterName}`);
      await refreshIncomingPage(invitationsPage);
    } catch (error) {
      console.error("Error rejecting request:", error);
      toast.error("Failed to reject connection request");
    }
  };

  const handleCancelRequest = async (requestId, recipientName) => {
    try {
      await connectionsApi.cancelConnectionRequest(requestId);
      toast.success(`Canceled request to ${recipientName}`);
      await refreshOutgoingPage(sentPage);
    } catch (error) {
      console.error("Error canceling request:", error);
      toast.error("Failed to cancel connection request");
    }
  };

  const handleSendRequest = async (userId, userName) => {
    if (connectingUserIds[userId]) return;

    setConnectingUserIds((prev) => ({ ...prev, [userId]: "connecting" }));
    try {
      const followStatus = await followsApi.getFollowStatus(userId);
      if (followStatus?.isCorporate) {
        await followsApi.followUser(userId);
        toast.success(`You are now following ${userName}!`);
      } else {
        await connectionsApi.sendConnectionRequest(userId);
        toast.success(`Connection request sent to ${userName}!`);
      }

      setConnectingUserIds((prev) => ({ ...prev, [userId]: "connected" }));

      setTimeout(() => {
        setConnectingUserIds((prev) => {
          const next = { ...prev };
          delete next[userId];
          return next;
        });

        setPeopleSearchResults((prev) =>
          prev ? prev.filter((u) => String(u.id) !== String(userId)) : prev,
        );

        setDiscoverableUsers((prev) => {
          const updated = prev.filter((u) => String(u.id) !== String(userId));

          if (!hasActiveSearch && updated.length <= 3) {
            const nextPage = peoplePage + 1;
            fetchDiscoverableUsers(nextPage, pageSize, true).then(
              (newItems) => {
                if (!newItems || newItems.length === 0) {
                  fetchDiscoverableUsers(1, pageSize, false);
                  setPeoplePage(1);
                } else {
                  setPeoplePage(nextPage);
                }
              },
            );
          }

          return updated;
        });
      }, 600);
    } catch (error) {
      console.error("Error sending network request:", error);
      setConnectingUserIds((prev) => {
        const next = { ...prev };
        delete next[userId];
        return next;
      });
      toast.error(
        error?.response?.data?.error ||
          error?.response?.data?.message ||
          "Failed to send request",
      );
    }
  };

  const handleRemoveConnection = async (peerUserId, peerName) => {
    try {
      await connectionsApi.removeConnection(peerUserId);
      toast.success(`Removed connection with ${peerName}`);

      setConnections((prev) =>
        prev.filter((conn) => String(conn.id) !== String(peerUserId)),
      );
      setBaselineNetworkUsers((prev) =>
        prev.filter((conn) => String(conn.id) !== String(peerUserId)),
      );
    } catch (error) {
      console.error("Error removing connection:", error);
      toast.error("Failed to remove connection");
    }
  };

  const connectionSearchBar = (
    <ConnectionSearchBar
      searchQuery={searchQuery}
      onSearchQueryChange={setSearchQuery}
      filters={filters}
      onFilterChange={handleFilterChange}
      onClearAll={handleClearSearchAndFilters}
      pageSize={pageSize}
      onPageSizeChange={setPageSize}
      showRefresh={activeTab === "people"}
      onRefresh={handleRefreshDiscover}
      isRefreshing={peopleRefreshing}
      isLoading={peopleLoading}
      showStructuredFilters
    />
  );

  const recruiterNetworkBanner = isRecruiterViewer ? (
    <div
      className={`mb-4 rounded-xl border px-3.5 py-2.5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between text-xs sm:text-sm ${
        hasActiveSearch
          ? subscriptionInfo.hasActiveSubscription
            ? "bg-[#EAF4E9] border-[#16730F]/25 text-[#1A3E32]"
            : "bg-amber-50 border-amber-200 text-amber-950"
          : "bg-[#F6F8F6] border-gray-200 text-gray-700"
      }`}
    >
      <div className="flex items-start sm:items-center gap-2 min-w-0">
        {hasActiveSearch ? (
          subscriptionInfo.hasActiveSubscription ? (
            <FaCrown className="h-4 w-4 text-[#16730F] shrink-0 mt-0.5 sm:mt-0" />
          ) : (
            <FaLock className="h-3.5 w-3.5 text-amber-700 shrink-0 mt-0.5 sm:mt-0" />
          )
        ) : (
          <FaInfoCircle className="h-4 w-4 text-[#16730F] shrink-0 mt-0.5 sm:mt-0" />
        )}
        <p className="leading-snug">
          {hasActiveSearch
            ? subscriptionInfo.hasActiveSubscription
              ? `Showing matching ${
                  isCorporateViewer ? "followers" : "connections"
                } — you can invite eligible candidates directly for an interview.`
              : `Matching ${
                  isCorporateViewer ? "followers" : "connections"
                } found. An active recruiter subscription is required to send interview invitations.`
            : `Search your ${
                isCorporateViewer ? "followers" : "connections"
              } by job title, state, school, or skills to find candidates and send interview invitations.`}
        </p>
      </div>

      {!subscriptionLoading && (
        <div className="shrink-0 flex items-center gap-2">
          {subscriptionInfo.hasActiveSubscription ? (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white border border-[#16730F]/25 text-[#16730F] font-semibold text-xs whitespace-nowrap">
              <FaCrown className="h-3 w-3" />
              {subscriptionInfo.planName}
            </span>
          ) : (
            <button
              type="button"
              onClick={() => navigate("/subscription-pricing")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16730F] hover:bg-[#145a0c] text-white font-semibold text-xs transition-colors whitespace-nowrap cursor-pointer"
            >
              <FaCrown className="h-3 w-3 text-[#FFB547]" />
              Upgrade Plan
            </button>
          )}
        </div>
      )}
    </div>
  ) : null;

  const recruiterPeopleNotice =
    isRecruiterViewer && activeTab === "people" ? (
      <div className="mb-4 rounded-xl border border-[#16730F]/20 bg-[#F6F8F6] px-3.5 py-2.5 flex items-start sm:items-center gap-2 text-xs sm:text-sm text-[#1A3E32]">
        <FaInfoCircle className="h-4 w-4 text-[#16730F] shrink-0 mt-0.5 sm:mt-0" />
        <p>
          Discover and connect with professionals here. To invite a candidate
          for an interview, search for them inside{" "}
          <button
            type="button"
            onClick={() => setActiveTab("network")}
            className="font-semibold text-[#16730F] underline underline-offset-2 cursor-pointer"
          >
            My Network
          </button>{" "}
          once connected.
        </p>
      </div>
    ) : null;

  const tabs = isCorporateViewer
    ? [
        {
          id: "followers",
          label: "Followers",
          icon: FaUserFriends,
          content: (
            <>
              {connectionSearchBar}
              {recruiterNetworkBanner}
              {networkLoading ? (
                <div className="py-10 flex flex-col items-center justify-center">
                  <Loader
                    fullscreen={false}
                    size="sm"
                    description="Updating followers..."
                  />
                </div>
              ) : (
                <ConnectionList
                  connections={visibleNetworkConnections}
                  totalCount={networkMeta.total}
                  searchQuery={searchQuery}
                  filters={filters}
                  skipLocalFilter
                  onClearFilters={handleClearSearchAndFilters}
                  onViewProfile={(userId) =>
                    navigate(`/user-profile/${userId}`)
                  }
                  variant="followers"
                  showRemoveButton={false}
                  canInviteCandidate={canInviteCandidate}
                  hasActiveSubscription={subscriptionInfo.hasActiveSubscription}
                  subscriptionLoading={subscriptionLoading}
                  isCandidateInvited={isCandidateInvited}
                  resolvingInviteUserId={resolvingInviteUserId}
                  onInviteCandidate={handleInviteCandidate}
                />
              )}
              {!hasActiveSearch && (
                <PaginationControls
                  currentPage={networkPage}
                  totalPages={Math.max(networkMeta.pages || 1, 1)}
                  onPageChange={setNetworkPage}
                />
              )}
            </>
          ),
        },
      ]
    : [
        {
          id: "network",
          label: "My Network",
          icon: FaUserFriends,
          content: (
            <>
              {connectionSearchBar}
              {recruiterNetworkBanner}
              {networkLoading ? (
                <div className="py-10 flex flex-col items-center justify-center">
                  <Loader
                    fullscreen={false}
                    size="sm"
                    description="Updating network..."
                  />
                </div>
              ) : (
                <ConnectionList
                  connections={visibleNetworkConnections}
                  totalCount={networkMeta.total}
                  onRemoveConnection={handleRemoveConnection}
                  searchQuery={searchQuery}
                  filters={filters}
                  skipLocalFilter
                  onClearFilters={handleClearSearchAndFilters}
                  onViewProfile={(userId) =>
                    navigate(`/user-profile/${userId}`)
                  }
                  canInviteCandidate={canInviteCandidate}
                  hasActiveSubscription={subscriptionInfo.hasActiveSubscription}
                  subscriptionLoading={subscriptionLoading}
                  isCandidateInvited={isCandidateInvited}
                  resolvingInviteUserId={resolvingInviteUserId}
                  onInviteCandidate={handleInviteCandidate}
                />
              )}
              {!hasActiveSearch && (
                <PaginationControls
                  currentPage={networkPage}
                  totalPages={Math.max(networkMeta.pages || 1, 1)}
                  onPageChange={setNetworkPage}
                />
              )}
            </>
          ),
        },
        {
          id: "people",
          label: "People",
          icon: FaUserPlus,
          count: discoverableUsers.length,
          content: (
            <>
              {connectionSearchBar}
              {recruiterPeopleNotice}
              <PeopleList
                users={visiblePeopleUsers}
                onSendRequest={handleSendRequest}
                onViewProfile={(userId) => navigate(`/user-profile/${userId}`)}
                isSearching={hasActiveSearch}
                searchLoading={peopleSearchLoading}
                connectingUserIds={connectingUserIds}
                connectedUserIds={connectedUserIdSet}
                outgoingUserIds={outgoingUserIdSet}
                onRefresh={handleRefreshDiscover}
                onClearFilters={handleClearSearchAndFilters}
                isRefreshing={peopleRefreshing}
                isLoading={peopleLoading}
              />
              {!hasActiveSearch && (
                <PaginationControls
                  currentPage={peoplePage}
                  totalPages={peopleHasMore ? peoplePage + 1 : peoplePage}
                  onPageChange={handlePeoplePageChange}
                />
              )}
            </>
          ),
        },
        {
          id: "invitations",
          label: "Invitations",
          icon: FaUserPlus,
          count: incomingMeta.total,
          content: (
            <>
              {connectionSearchBar}
              <RequestList
                requests={incomingRequests}
                totalCount={incomingMeta.total}
                type="incoming"
                searchQuery={searchQuery}
                filters={filters}
                onClearFilters={handleClearSearchAndFilters}
                onAccept={handleAcceptRequest}
                onReject={handleRejectRequest}
                onViewProfile={(userId) => navigate(`/user-profile/${userId}`)}
              />
              <PaginationControls
                currentPage={invitationsPage}
                totalPages={Math.max(incomingMeta.pages || 1, 1)}
                onPageChange={setInvitationsPage}
              />
            </>
          ),
        },
        {
          id: "sent",
          label: "Sent",
          icon: FaClock,
          count: outgoingMeta.total,
          content: (
            <>
              {connectionSearchBar}
              <RequestList
                requests={outgoingRequests}
                totalCount={outgoingMeta.total}
                type="outgoing"
                searchQuery={searchQuery}
                filters={filters}
                onClearFilters={handleClearSearchAndFilters}
                onCancel={handleCancelRequest}
                onViewProfile={(userId) => navigate(`/user-profile/${userId}`)}
              />
              <PaginationControls
                currentPage={sentPage}
                totalPages={Math.max(outgoingMeta.pages || 1, 1)}
                onPageChange={setSentPage}
              />
            </>
          ),
        },
      ];

  if (loading) {
    return (
      <NewsFeedLayout showSidebars={false}>
        <div className="min-h-screen bg-[#F5F5F5] flex items-center justify-center px-4">
          <Loader
            fullscreen={false}
            description={
              isCorporateViewer
                ? "Loading followers..."
                : "Loading connections..."
            }
          />
        </div>
      </NewsFeedLayout>
    );
  }

  return (
    <NewsFeedLayout showSidebars={false}>
      <div className="min-h-screen bg-[#F5F5F5] w-full min-w-0">
        <div className="w-full min-w-0 max-w-4xl mx-auto px-3 sm:px-4 md:px-6 py-4 sm:py-6">
          <div className="mb-4 sm:mb-6">
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A3E32] mb-1 sm:mb-2">
              {isCorporateViewer ? "Followers" : "Connections"}
            </h1>
            <p className="text-sm sm:text-base text-gray-600">
              {isCorporateViewer
                ? "Search and connect with followers by job title, state, school, or skills"
                : "Search and grow your network by job title, state, school, or skills"}
            </p>
          </div>

          <div className="bg-white rounded-xl sm:rounded-2xl shadow-sm overflow-hidden min-w-0">
            <div className="flex w-full border-b border-gray-200">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex flex-1 min-w-0 flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 py-3 px-1 sm:py-4 sm:px-4 md:px-5 transition-colors cursor-pointer ${
                      isActive
                        ? "bg-[#16730F] text-white font-semibold"
                        : "text-gray-600 hover:bg-gray-50 font-medium"
                    }`}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                    <span className="text-[10px] sm:text-sm leading-tight text-center w-full min-w-0 truncate px-0.5">
                      {tab.label}
                    </span>
                    {typeof tab.count === "number" && tab.count > 0 && (
                      <span
                        className={`px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[10px] sm:text-xs leading-none font-bold ${
                          isActive
                            ? "bg-white text-[#16730F]"
                            : "bg-[#16730F] text-white"
                        }`}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div
              ref={tabContentRef}
              className="p-3 sm:p-4 md:p-6 scroll-mt-20 min-w-0"
            >
              {tabs.find((tab) => tab.id === activeTab)?.content}
            </div>
          </div>
        </div>
      </div>

      {/* Subscription Required Modal for unsubscribed recruiters */}
      <SubscriptionRequiredModal
        isOpen={Boolean(subscriptionGateCandidate)}
        onClose={() => setSubscriptionGateCandidate(null)}
        candidateName={subscriptionGateCandidate?.name || ""}
        candidateTitle={subscriptionGateCandidate?.jobTitle || ""}
        statusLabel={subscriptionInfo.statusLabel}
        onViewPlans={() => navigate("/subscription-pricing")}
        onManageSubscription={() => navigate("/subscription-dashboard")}
      />

      {/* Interview Invitation Modal for subscribed recruiters */}
      <InterviewInviteModal
        isOpen={Boolean(inviteModalCandidate)}
        onClose={() => setInviteModalCandidate(null)}
        candidate={inviteModalCandidate}
        isReinvite={isCandidateInvited(inviteModalCandidate)}
        onSuccess={handleInterviewInviteSuccess}
        onUpgrade={() => navigate("/subscription-pricing")}
      />
    </NewsFeedLayout>
  );
};

// People Discovery List Component
const PeopleList = ({
  users,
  onSendRequest,
  onViewProfile,
  isSearching,
  searchLoading,
  connectingUserIds = {},
  connectedUserIds = new Set(),
  outgoingUserIds = new Set(),
  onRefresh,
  onClearFilters,
  isRefreshing = false,
  isLoading = false,
}) => {
  const usersArray = Array.isArray(users) ? users : [];

  if (searchLoading || isLoading) {
    return (
      <div className="text-center py-10 sm:py-14 px-2">
        <Loader
          fullscreen={false}
          size="sm"
          description={
            searchLoading
              ? "Searching professionals..."
              : "Finding people you may know..."
          }
        />
      </div>
    );
  }

  if (usersArray.length === 0) {
    return (
      <div className="text-center py-10 sm:py-14 px-4 bg-gray-50/70 rounded-2xl border border-gray-100">
        <div className="w-16 h-16 bg-[#16730F]/10 rounded-full flex items-center justify-center mx-auto mb-4 text-[#16730F]">
          <FaUserFriends className="h-8 w-8" />
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-[#1A3E32] mb-1">
          {isSearching
            ? "No matching people found"
            : "No more recommendations right now"}
        </h3>
        <p className="text-gray-500 text-sm sm:text-base max-w-md mx-auto mb-5">
          {isSearching
            ? "Try searching with a different job title, state, school, skill, or name."
            : "You've gone through current suggestions! Refresh to discover more professionals."}
        </p>
        {isSearching && onClearFilters ? (
          <button
            type="button"
            onClick={onClearFilters}
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#16730F] text-white rounded-xl hover:bg-[#145a0c] active:scale-95 transition-all text-sm font-semibold shadow-sm cursor-pointer"
          >
            Clear Search &amp; Filters
          </button>
        ) : (
          !isSearching &&
          onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#16730F] text-white rounded-xl hover:bg-[#145a0c] active:scale-95 transition-all text-sm font-semibold shadow-sm disabled:opacity-50 cursor-pointer"
            >
              <FaSyncAlt
                className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>Discover More People</span>
            </button>
          )
        )}
      </div>
    );
  }

  return (
    <div className="space-y-3 sm:space-y-4">
      {usersArray.map((user) => {
        const userKey = String(user.id);
        const state = connectingUserIds[user.id];
        const isConnecting = state === "connecting";
        const isJustConnected = state === "connected";
        const isAlreadyConnected = connectedUserIds.has(userKey);
        const isPendingRequest = outgoingUserIds.has(userKey);

        const subtitleParts = [];
        if (user.jobTitle) {
          subtitleParts.push(user.jobTitle);
          if (user.company) subtitleParts.push(user.company);
        } else if (user.company) {
          subtitleParts.push(user.company);
        } else if (user.role) {
          subtitleParts.push(formatDisplayRole(user.role, "Member"));
        }
        const subtitle = subtitleParts.join(" · ");
        const locationLabel = user.location || user.state || null;
        const schoolLabel = user.school || null;
        const skills = Array.isArray(user.skills) ? user.skills : [];
        const visibleSkills = skills.slice(0, MAX_VISIBLE_SKILLS);
        const remainingSkills = Math.max(0, skills.length - MAX_VISIBLE_SKILLS);

        return (
          <div
            key={user.id}
            className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-3.5 sm:p-4 bg-gray-50 hover:bg-gray-100/80 rounded-xl transition-all duration-200 border border-gray-100 hover:border-gray-200 min-w-0"
          >
            <button
              type="button"
              onClick={() => onViewProfile(user.id)}
              className="flex items-start sm:items-center gap-3 sm:gap-4 min-w-0 text-left hover:opacity-90 w-full sm:w-auto flex-1 cursor-pointer"
            >
              <img
                src={getAuthorProfileImageUrl(user)}
                alt={user.name}
                className="w-11 h-11 sm:w-12 sm:h-12 shrink-0 rounded-full object-cover ring-2 ring-white shadow-xs mt-0.5 sm:mt-0"
              />
              <div className="min-w-0 flex-1 space-y-1">
                <h3 className="font-semibold text-[#1A3E32] text-sm sm:text-base truncate hover:text-[#16730F] transition-colors">
                  <DisplayNameWithBadge
                    user={user}
                    fallback={user.name}
                    badgeSize="xs"
                  />
                </h3>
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
                    {remainingSkills > 0 && (
                      <span className="text-[11px] font-medium text-gray-500">
                        +{remainingSkills}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </button>

            {isAlreadyConnected ? (
              <span className="w-full sm:w-auto shrink-0 px-4 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 bg-[#EAF4E9] text-[#16730F] border border-[#16730F]/20">
                <FaCheck className="h-3.5 w-3.5" />
                <span>Connected</span>
              </span>
            ) : isPendingRequest ? (
              <span className="w-full sm:w-auto shrink-0 px-4 py-2.5 min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 bg-gray-100 text-gray-600 border border-gray-200">
                <FaClock className="h-3.5 w-3.5" />
                <span>Request Sent</span>
              </span>
            ) : (
              <button
                type="button"
                disabled={isConnecting || isJustConnected}
                onClick={() => onSendRequest(user.id, user.name)}
                className={`w-full sm:w-auto shrink-0 px-5 py-2.5 min-h-[42px] rounded-xl transition-all duration-200 text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer ${
                  isJustConnected
                    ? "bg-emerald-600 text-white cursor-default"
                    : isConnecting
                      ? "bg-[#16730F]/80 text-white cursor-wait opacity-90"
                      : "bg-[#16730F] text-white hover:bg-[#145a0c] active:scale-95 shadow-xs"
                }`}
              >
                {isJustConnected ? (
                  <>
                    <FaCheck className="h-3.5 w-3.5" />
                    <span>Connected</span>
                  </>
                ) : isConnecting ? (
                  <>
                    <FaSpinner className="animate-spin h-3.5 w-3.5" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <FaUserPlus className="h-3.5 w-3.5" />
                    <span>Connect</span>
                  </>
                )}
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
};

const PaginationControls = ({ currentPage, totalPages, onPageChange }) => {
  if (totalPages <= 1) return null;

  const buildPageItems = () => {
    const items = [];
    const add = (value) => items.push(value);

    add(1);

    const windowStart = Math.max(2, currentPage - 1);
    const windowEnd = Math.min(totalPages - 1, currentPage + 1);

    if (windowStart > 2) add("left-ellipsis");
    for (let page = windowStart; page <= windowEnd; page += 1) add(page);
    if (windowEnd < totalPages - 1) add("right-ellipsis");

    if (totalPages > 1) add(totalPages);

    return items;
  };

  const pageItems = buildPageItems();

  return (
    <div className="flex flex-col items-stretch sm:items-center gap-3 mt-4 sm:mt-6 min-w-0">
      <span className="text-xs sm:text-sm text-gray-600 text-center order-first sm:order-none">
        Page {currentPage} of {totalPages}
      </span>
      <div className="flex flex-wrap items-center justify-center gap-2 w-full">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="flex-1 sm:flex-none min-h-[44px] px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
        >
          Previous
        </button>
        <div className="hidden sm:flex items-center gap-1 flex-wrap justify-center">
          {pageItems.map((item, index) => {
            if (typeof item !== "number") {
              return (
                <span
                  key={`${item}-${index}`}
                  className="px-2 text-gray-500 select-none"
                >
                  …
                </span>
              );
            }

            const isActive = item === currentPage;
            return (
              <button
                key={item}
                type="button"
                onClick={() => onPageChange(item)}
                className={`min-w-8 h-8 px-2 rounded-md text-sm border transition-colors cursor-pointer ${
                  isActive
                    ? "bg-[#16730F] border-[#16730F] text-white font-bold"
                    : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                }`}
                aria-current={isActive ? "page" : undefined}
              >
                {item}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="flex-1 sm:flex-none min-h-[44px] px-3 py-2 rounded-lg border border-gray-300 text-sm text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 cursor-pointer"
        >
          Next
        </button>
      </div>
    </div>
  );
};

export default Connections;
