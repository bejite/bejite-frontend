import { useEffect } from "react";
import { useSelector } from "react-redux";
import * as Sentry from "@sentry/react";

/** Tags error reports with the logged-in admin's ID only (no email or name). Mount once inside AuthBootstrap. */
export default function SentryUserSync() {
  const userId = useSelector((state) => state.auth?.user?.id);

  useEffect(() => {
    Sentry.setUser(userId ? { id: String(userId) } : null);
  }, [userId]);

  return null;
}