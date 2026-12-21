import { Navigate, useParams } from "react-router-dom";

export function LegacyCourseEditRedirect() {
  const { courseId } = useParams();
  return <Navigate to={`/e-learning/partner/${courseId}/edit`} replace />;
}

export function LegacyCourseDetailsRedirect() {
  const { courseId } = useParams();
  return <Navigate to={`/e-learning/partner/${courseId}`} replace />;
}
