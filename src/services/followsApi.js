import axiosInstance from '../utils/axiosInstance';
import { buildConnectionSearchParams } from '../utils/connectionSearch';

export const followUser = async (userId) => {
  const response = await axiosInstance.post(
    `/api/follows/${encodeURIComponent(String(userId))}`,
  );
  return response.data;
};

export const unfollowUser = async (userId) => {
  const response = await axiosInstance.delete(
    `/api/follows/${encodeURIComponent(String(userId))}`,
  );
  return response.data;
};

export const getFollowStatus = async (userId) => {
  const response = await axiosInstance.get(
    `/api/follows/status/${encodeURIComponent(String(userId))}`,
  );
  return response.data;
};

export const getMyFollowers = async (page = 1, limit = 20, q = '', filters = {}) => {
  const params = buildConnectionSearchParams({
    query: q,
    filters,
    page,
    limit,
  });
  const response = await axiosInstance.get('/api/follows/followers', {
    params,
  });
  return response.data;
};
