/**
 * Pitches API — 24h Pitch Hub
 */

import axiosInstance from "../utils/axiosInstance";
import { getUploadSizeError, apiErrorMessage } from "../utils/uploadLimits";
import { upgradePitchThumbnailUrl } from "../utils/pitchThumbnail";

const PITCHES_API_URL = "/api/pitches";

function normalizePitchRecord(pitch) {
  if (!pitch || typeof pitch !== "object") return pitch;
  const poster = upgradePitchThumbnailUrl(
    pitch.videoPoster || pitch.videoThumbnailUrl || pitch.thumbnailUrl,
    pitch.videoUrl,
    { mode: "poster" }
  );
  const industries = Array.isArray(pitch.industries)
    ? pitch.industries
    : Array.isArray(pitch.targetSectors)
      ? pitch.targetSectors
      : [];
  const targetSectors = Array.isArray(pitch.targetSectors)
    ? pitch.targetSectors
    : industries;
  const targetEmployeeCounts = Array.isArray(pitch.targetEmployeeCounts)
    ? pitch.targetEmployeeCounts
    : Array.isArray(pitch.target_employee_counts)
      ? pitch.target_employee_counts
      : [];
  const targetCompanyAges = Array.isArray(pitch.targetCompanyAges)
    ? pitch.targetCompanyAges
    : Array.isArray(pitch.target_company_ages)
      ? pitch.target_company_ages
      : [];
  const targetCompanyIds = Array.isArray(pitch.targetCompanyIds)
    ? pitch.targetCompanyIds
    : Array.isArray(pitch.target_company_ids)
      ? pitch.target_company_ids
      : [];
  const targetCompanies = Array.isArray(pitch.targetCompanies)
    ? pitch.targetCompanies
    : Array.isArray(pitch.target_companies)
      ? pitch.target_companies
      : [];

  return {
    ...pitch,
    industries,
    targetSectors,
    targetEmployeeCounts,
    targetCompanyAges,
    targetCompanyIds,
    targetCompanies,
    ...(poster
      ? {
          videoPoster: poster,
          videoThumbnailUrl: pitch.videoThumbnailUrl
            ? poster
            : pitch.videoThumbnailUrl,
        }
      : {}),
  };
}

export const uploadPitchMedia = async (file) => {
  const sizeError = getUploadSizeError(file);
  if (sizeError) {
    const err = new Error(sizeError);
    err.response = { data: { error: sizeError, message: sizeError } };
    throw err;
  }

  const formData = new FormData();
  formData.append("media", file);

  const response = await axiosInstance.post(
    `${PITCHES_API_URL}/upload-media`,
    formData
  );
  const data = response.data || {};
  const first = Array.isArray(data.media) ? data.media[0] : null;
  const uploadedUrl = data.url || first?.url;
  const rawThumb = data.thumbnailUrl ?? first?.thumbnailUrl ?? null;
  return {
    url: uploadedUrl,
    kind: data.kind || first?.kind || "video",
    thumbnailUrl: upgradePitchThumbnailUrl(rawThumb, uploadedUrl, {
      mode: "upload",
    }),
  };
};

export const getPitchFeed = async (limit = 20, options = {}) => {
  const params = { limit };
  if (options.category) params.category = options.category;
  if (options.cursor) params.cursor = options.cursor;
  if (options.sector) params.sector = options.sector;
  if (options.employeeCount) params.employee_count = options.employeeCount;
  if (options.companyAge) params.company_age = options.companyAge;
  if (options.companyId) params.company_id = options.companyId;
  const response = await axiosInstance.get(`${PITCHES_API_URL}/feed`, { params });
  return {
    pitches: Array.isArray(response.data?.pitches)
      ? response.data.pitches.map(normalizePitchRecord)
      : [],
    nextCursor: response.data?.nextCursor || null,
  };
};

export const getMyPitches = async (status = "all") => {
  const response = await axiosInstance.get(`${PITCHES_API_URL}/mine`, {
    params: { status },
  });
  return Array.isArray(response.data?.pitches)
    ? response.data.pitches.map(normalizePitchRecord)
    : [];
};

export const getPitch = async (pitchId) => {
  const response = await axiosInstance.get(`${PITCHES_API_URL}/${pitchId}`);
  return normalizePitchRecord(response.data?.pitch) || null;
};

export const createPitch = async (payload) => {
  const response = await axiosInstance.post(PITCHES_API_URL, payload);
  return normalizePitchRecord(response.data?.pitch) || null;
};

export const updatePitch = async (pitchId, payload) => {
  const response = await axiosInstance.patch(
    `${PITCHES_API_URL}/${pitchId}`,
    payload
  );
  return normalizePitchRecord(response.data?.pitch) || null;
};

export const deletePitch = async (pitchId) => {
  const response = await axiosInstance.delete(`${PITCHES_API_URL}/${pitchId}`);
  return response.data;
};

export const likePitch = async (pitchId) => {
  const response = await axiosInstance.post(`${PITCHES_API_URL}/${pitchId}/like`);
  return response.data;
};

export const unlikePitch = async (pitchId) => {
  const response = await axiosInstance.delete(
    `${PITCHES_API_URL}/${pitchId}/like`
  );
  return response.data;
};

export const sharePitch = async (pitchId) => {
  const response = await axiosInstance.post(
    `${PITCHES_API_URL}/${pitchId}/share`
  );
  return response.data;
};

export const viewPitch = async (pitchId) => {
  try {
    const response = await axiosInstance.post(
      `${PITCHES_API_URL}/${pitchId}/view`
    );
    return response.data;
  } catch (error) {
    console.warn("viewPitch failed:", apiErrorMessage(error));
    return null;
  }
};

export const recordPitchCta = async (pitchId) => {
  const response = await axiosInstance.post(`${PITCHES_API_URL}/${pitchId}/cta`);
  return response.data;
};

export { apiErrorMessage };
