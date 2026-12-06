/**
 * Connections API Service
 * Dedicated service for all connection-related operations
 */

import axiosInstance from '../utils/axiosInstance';
import { fetchFullUserProfile } from './fetchFullUserProfile';
import {
  buildConnectionSearchParams,
  buildCandidateDiscoveryParams,
  extractSearchUsersArray,
  normalizeConnectionProfile,
} from '../utils/connectionSearch';

const profileEnrichmentCache = new Map();
const profileEnrichmentInflight = new Map();
const candidateIdCache = new Map();

/**
 * Get user's accepted connections
 */
export const getConnections = async (page = 1, limit = 10, q = '', filters = {}) => {
  try {
    const params = buildConnectionSearchParams({
      query: q,
      filters,
      page,
      limit,
    });
    const response = await axiosInstance.get('/api/connections', { params });
    return response.data;
  } catch (error) {
    console.error('Error fetching connections:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

/**
 * Get mutual connections with another user
 */
export const getMutualConnections = async (otherUserId, page = 1, limit = 20) => {
  try {
    const response = await axiosInstance.get(
      `/api/connections/mutual/${encodeURIComponent(String(otherUserId))}`,
      {
        params: { page, limit },
      },
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching mutual connections:', error);
    throw error;
  }
};

/**
 * Get connection status with another user
 */
export const getConnectionStatus = async (otherUserId) => {
  try {
    const response = await axiosInstance.get(
      `/api/connections/status/${encodeURIComponent(String(otherUserId))}`,
    );
    return response.data;
  } catch (error) {
    console.error('Error fetching connection status:', error);
    throw error;
  }
};

/**
 * Send connection request to another user
 */
export const sendConnectionRequest = async (toUserId) => {
  try {
    const response = await axiosInstance.post('/api/connections/requests', {
      toUserId: toUserId != null && toUserId !== '' ? String(toUserId) : toUserId,
    });
    return response.data;
  } catch (error) {
    console.error('Error sending connection request:', error);
    throw error;
  }
};

/**
 * Get incoming connection requests
 */
export const getIncomingRequests = async (page = 1, limit = 10) => {
  try {
    const response = await axiosInstance.get('/api/connections/requests/incoming', {
      params: { page, limit },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching incoming requests:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

/**
 * Get outgoing connection requests
 */
export const getOutgoingRequests = async (page = 1, limit = 10) => {
  try {
    const response = await axiosInstance.get('/api/connections/requests/outgoing', {
      params: { page, limit },
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching outgoing requests:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

/**
 * Accept incoming connection request
 */
export const acceptConnectionRequest = async (requestId) => {
  try {
    const response = await axiosInstance.post(`/api/connections/requests/${requestId}/accept`);
    return response.data;
  } catch (error) {
    console.error('Error accepting connection request:', error);
    throw error;
  }
};

/**
 * Accept pending request from a specific user (profile Accept).
 */
export const acceptConnectionRequestFromUser = async (fromUserId) => {
  try {
    const response = await axiosInstance.post(
      `/api/connections/requests/from/${encodeURIComponent(String(fromUserId))}/accept`,
    );
    return response.data;
  } catch (error) {
    console.error('Error accepting connection request from user:', error);
    throw error;
  }
};

/**
 * Reject incoming connection request
 */
export const rejectConnectionRequest = async (requestId) => {
  try {
    const response = await axiosInstance.post(`/api/connections/requests/${requestId}/reject`);
    return response.data;
  } catch (error) {
    console.error('Error rejecting connection request:', error);
    throw error;
  }
};

/**
 * Cancel outgoing connection request
 */
export const cancelConnectionRequest = async (requestId) => {
  try {
    const response = await axiosInstance.delete(`/api/connections/requests/${requestId}`);
    return response.data;
  } catch (error) {
    console.error('Error canceling connection request:', error);
    throw error;
  }
};

/**
 * Remove existing connection (unfriend)
 */
export const removeConnection = async (peerUserId) => {
  try {
    const response = await axiosInstance.delete(`/api/connections/${peerUserId}`);
    return response.data;
  } catch (error) {
    console.error('Error removing connection:', error);
    throw error;
  }
};

/**
 * Discover users available for connection
 */
export const discoverUsers = async (limit = 20, offset = 0) => {
  try {
    const response = await axiosInstance.get('/api/connections/discover', {
      params: { limit, offset, _t: Date.now() },
    });
    return response.data;
  } catch (error) {
    console.error('Error discovering users:', error);
    console.error('Error response:', error.response?.data);
    throw error;
  }
};

/**
 * Search for users to connect with across name, job title, state, school, and skills.
 * Normalizes both `{ users: [...] }` and `{ success: true, data: [...] }` API shapes.
 */
export const searchUsers = async (query = '', limit = 20, offset = 0, filters = {}) => {
  try {
    const params = buildConnectionSearchParams({
      query,
      filters,
      limit,
      offset,
    });
    const response = await axiosInstance.get('/api/connections/search', {
      params,
    });
    const users = extractSearchUsersArray(response.data);
    return {
      ...(response.data && typeof response.data === 'object' ? response.data : {}),
      users,
      data: users,
    };
  } catch (error) {
    console.error('Error searching users:', error);
    throw error;
  }
};

/**
 * Fuzzy search candidates via GET /api/candidates/search (job titles, locations, skills, schools).
 * Degrades cleanly if the endpoint is unavailable or returns empty results.
 */
export const searchCandidatesForConnections = async ({
  query = '',
  filters = {},
  page = 1,
  limit = 20,
} = {}) => {
  try {
    const params = buildCandidateDiscoveryParams({
      query,
      filters,
      page,
      limit,
    });
    if (!params.q && !params.location && !params.skills) {
      return { success: true, users: [], pagination: null };
    }
    const response = await axiosInstance.get('/api/candidates/search', {
      params,
    });
    const rawItems = extractSearchUsersArray(response.data);
    const users = rawItems
      .map((item) =>
        normalizeConnectionProfile(item, {
          isCandidateRecord: true,
          defaultRole: 'jobseeker',
        }),
      )
      .filter(Boolean);

    return {
      success: Boolean(response.data?.success ?? true),
      users,
      pagination: response.data?.pagination ?? null,
    };
  } catch (error) {
    console.warn('Candidate discovery search unavailable:', error?.message || error);
    return { success: false, users: [], pagination: null };
  }
};

/**
 * Fetch and cache a user's full profile + CV metadata for rich client-side filtering
 * (job title, state/location, school/institution, skills).
 */
export const enrichUserProfileForSearch = async (userId) => {
  if (userId == null || userId === '') return null;
  const key = String(userId);

  if (profileEnrichmentCache.has(key)) {
    return profileEnrichmentCache.get(key);
  }
  if (profileEnrichmentInflight.has(key)) {
    return profileEnrichmentInflight.get(key);
  }

  const request = (async () => {
    try {
      const fullProfile = await fetchFullUserProfile(key);
      profileEnrichmentCache.set(key, fullProfile ?? null);
      return fullProfile ?? null;
    } catch {
      profileEnrichmentCache.set(key, null);
      return null;
    } finally {
      profileEnrichmentInflight.delete(key);
    }
  })();

  profileEnrichmentInflight.set(key, request);
  return request;
};

/**
 * Read cached enriched profile synchronously if available.
 */
export const getCachedEnrichedProfile = (userId) => {
  if (userId == null || userId === '') return undefined;
  const key = String(userId);
  return profileEnrichmentCache.has(key)
    ? profileEnrichmentCache.get(key)
    : undefined;
};

/**
 * Resolve the backend `candidates.id` required by POST /api/interview-invitations
 * for a connected jobseeker profile.
 */
export const resolveCandidateIdForUser = async (user) => {
  if (!user || user.id == null) return null;
  if (user.candidateId != null && user.candidateId !== '') {
    return user.candidateId;
  }

  const userKey = String(user.id);
  if (candidateIdCache.has(userKey)) {
    return candidateIdCache.get(userKey);
  }

  // 1. Check cached or fresh full profile payload
  const fullProfile = await enrichUserProfileForSearch(userKey);
  const fromProfile =
    fullProfile?.user?.candidate_id ??
    fullProfile?.user?.candidateId ??
    fullProfile?.cv?.bio?.candidate_id ??
    null;
  if (fromProfile != null && fromProfile !== '') {
    candidateIdCache.set(userKey, fromProfile);
    return fromProfile;
  }

  // 2. Try direct candidate profile lookup by user id
  try {
    const res = await axiosInstance.get(
      `/api/candidates/${encodeURIComponent(userKey)}`,
    );
    const payload = res.data?.data ?? res.data?.candidate ?? res.data;
    const directId = payload?.candidate_id ?? payload?.candidateId ?? payload?.id ?? null;
    if (directId != null && directId !== '') {
      candidateIdCache.set(userKey, directId);
      return directId;
    }
  } catch {
    // Fallback to candidate search match below
  }

  // 3. Match via /api/candidates/search using email or display name
  const lookupQuery = String(user.email || user.name || '').trim();
  if (lookupQuery) {
    try {
      const res = await axiosInstance.get('/api/candidates/search', {
        params: { q: lookupQuery, limit: 10 },
      });
      const items = extractSearchUsersArray(res.data);
      const exactMatch = items.find(
        (item) => String(item.user_id ?? item.userId ?? '') === userKey,
      );
      if (exactMatch?.id != null) {
        candidateIdCache.set(userKey, exactMatch.id);
        return exactMatch.id;
      }
    } catch {
      // Fallback below
    }
  }

  // 4. Fallback to canonical user id
  return user.id;
};
