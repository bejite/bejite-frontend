import { Suspense, lazy } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ToastContainer } from "react-toastify";
import { useSelector } from "react-redux";
import { GoogleOAuthProvider } from "@react-oauth/google";

import AuthBootstrap from "./components/AuthBootstrap";
import PushNotificationBootstrap from "./components/PushNotificationBootstrap";
import AdminProtectedRoute from "./components/admin/AdminProtectedRoute";
import AdminLayout from "./components/admin/AdminLayout";
import { getDefaultAdminPath } from "./constants/adminPermissions";
import Loader from "./components/ui/Loader";
import { AdminInboxProvider } from "./context/AdminInboxProvider";
import SentryUserSync from "./components/SentryUserSync";

const AdminLogin = lazy(() => import("./page/admin/AdminLogin"));
const AdminDashboard = lazy(() => import("./page/admin/AdminDashboard"));
const AdminDemographics = lazy(() => import("./page/admin/AdminDemographics"));
const AdminEngagement = lazy(() => import("./page/admin/AdminEngagement"));
const AdminJobs = lazy(() => import("./page/admin/AdminJobs"));
const AdminList = lazy(() => import("./page/admin/AdminList"));
const AdminAdPro = lazy(() => import("./page/admin/AdminAdPro"));
const AdminUsers = lazy(() => import("./page/admin/AdminUsers"));
const AdminRevenue = lazy(() => import("./page/admin/AdminRevenue"));
const AdminRecruitment = lazy(() => import("./page/admin/AdminRecruitment"));
const AdminEmailOutreach = lazy(
  () => import("./page/admin/AdminEmailOutreach"),
);
const AdminMailbox = lazy(() => import("./page/admin/AdminMailbox"));
const AdminEvents = lazy(() => import("./page/admin/AdminEvents"));
const AdminNotifications = lazy(
  () => import("./page/admin/AdminNotifications"),
);
const EmailSent = lazy(() => import("./page/auth/EmailSent"));
const AuthSuccess = lazy(() => import("./page/auth/AuthSuccess"));
const AuthFailure = lazy(() => import("./page/auth/AuthFailure"));

const GOOGLE_CLIENT_ID = "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";

function RouteFallback() {
  return (
    <div className="flex h-[60vh] items-center justify-center">
      <Loader fullscreen={false} />
    </div>
  );
}

function AdminIndexRedirect() {
  const { user } = useSelector((state) => state.auth);
  return <Navigate to={getDefaultAdminPath(user?.admin_role)} replace />;
}

function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Router>
        <AuthBootstrap>
          <PushNotificationBootstrap />
          <SentryUserSync />
          <Suspense fallback={<RouteFallback />}>
            <Routes>
              {/* Admin Routes */}
              <Route path="/" element={<AdminLogin />} />
              <Route path="/admin/login" element={<AdminLogin />} />
              <Route
                path="/admin"
                element={
                  <AdminProtectedRoute>
                    <AdminInboxProvider>
                      <AdminLayout />
                    </AdminInboxProvider>
                  </AdminProtectedRoute>
                }
              >
                <Route index element={<AdminIndexRedirect />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="users" element={<AdminUsers />} />
                <Route path="jobs" element={<AdminJobs />} />
                <Route path="revenue" element={<AdminRevenue />} />
                <Route path="engagement" element={<AdminEngagement />} />
                <Route path="recruitment" element={<AdminRecruitment />} />
                <Route path="demographics" element={<AdminDemographics />} />
                <Route path="admins" element={<AdminList />} />
                <Route path="adpro" element={<AdminAdPro />} />
                <Route path="email-outreach" element={<AdminEmailOutreach />} />
                <Route path="mailbox" element={<AdminMailbox />} />
                <Route
                  path="recruiter-mail"
                  element={<Navigate to="/admin/mailbox" replace />}
                />
                <Route path="events" element={<AdminEvents />} />
                <Route path="notifications" element={<AdminNotifications />} />
              </Route>

              <Route path="/auth/email-sent" element={<EmailSent />} />
              <Route path="/auth/success" element={<AuthSuccess />} />
              <Route path="/auth/failure" element={<AuthFailure />} />
            </Routes>
          </Suspense>
          <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
          />
        </AuthBootstrap>
      </Router>
    </GoogleOAuthProvider>
  );
}

export default App;
