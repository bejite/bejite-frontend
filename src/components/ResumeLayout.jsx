import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect, useCallback, useMemo } from "react";
import useAuth from "../hooks/useAuth";
import axiosInstance from "../utils/axiosInstance";
import useSyncProfilePhoto from "../hooks/useSyncProfilePhoto";
import { calculateCvCompletion } from "../utils/cvCompletion";
import { getUser } from "../utils/tokenManager";

const stepMap = {
  "/bio": 1,
  "/education": 2,
  "/skills": 3,
  "/work-history": 4,
  "/certificate": 5,
  "/links": 6,
  "/job-type": 7,
};

const editStepMap = {
  "/edit-profile/bio": 1,
  "/edit-profile/education": 2,
  "/edit-profile/skills": 3,
  "/edit-profile/work-history": 4,
  "/edit-profile/certificate": 5,
  "/edit-profile/links": 6,
  "/edit-profile/job-type": 7,
};

const ResumeLayout = () => {
  useSyncProfilePhoto();
  const location = useLocation();
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const user = authUser || getUser();

  // Determine if we're in edit mode
  const isEditMode = location.pathname.startsWith("/edit-profile");

  // Get current step based on path
  const currentStep = isEditMode
    ? editStepMap[location.pathname] || 1
    : stepMap[location.pathname] || 1;

  const [cvData, setCvData] = useState(null);
  const [jobTypeData, setJobTypeData] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const fetchCvSnapshot = useCallback(async () => {
    if (!user?.id) return;
    setIsLoading(true);
    try {
      const [completeRes, jobTypeRes] = await Promise.allSettled([
        axiosInstance.get(`/api/cv-builder/complete/${user.id}`),
        axiosInstance.get(`/api/cv-builder/job-type/${user.id}`),
      ]);

      if (
        completeRes.status === "fulfilled" &&
        completeRes.value?.data?.success
      ) {
        setCvData(completeRes.value.data.data || null);
      }
      if (
        jobTypeRes.status === "fulfilled" &&
        jobTypeRes.value?.data?.success
      ) {
        setJobTypeData(jobTypeRes.value.data.data || null);
      }
    } catch (error) {
      console.error("Error fetching CV data:", error);
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  // Refresh CV snapshot on initial mount and whenever moving across CV steps
  useEffect(() => {
    fetchCvSnapshot();
  }, [fetchCvSnapshot, location.pathname]);

  const cvCompletion = useMemo(
    () =>
      calculateCvCompletion({
        profile: user,
        cv: cvData,
        jobType: jobTypeData,
      }),
    [user, cvData, jobTypeData],
  );

  // Determine navigation paths based on mode
  const getPath = (step) => {
    if (isEditMode) {
      const paths = [
        "/edit-profile/bio",
        "/edit-profile/education",
        "/edit-profile/skills",
        "/edit-profile/work-history",
        "/edit-profile/certificate",
        "/edit-profile/links",
        "/edit-profile/job-type",
      ];
      return paths[step - 1];
    }
    const paths = [
      "/bio",
      "/education",
      "/skills",
      "/work-history",
      "/certificate",
      "/links",
      "/job-type",
    ];
    return paths[step - 1];
  };

  return (
    <>
      <Outlet
        context={{
          currentStep,
          isEditMode,
          cvData,
          jobTypeData,
          cvCompletion,
          refreshCvData: fetchCvSnapshot,
          isLoading,
          getPath,
          navigate,
        }}
      />
    </>
  );
};

export default ResumeLayout;
