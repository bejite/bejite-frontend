/**
 * Recruiter subscription and connection-scoped interview invite rules.
 *
 * Business rules:
 * 1. Recruiters (individual & corporate) can search candidates by keyword, job title,
 *    state/location, school, or skills.
 * 2. On the Connections page, a recruiter may ONLY invite a candidate for an interview
 *    when they have searched out that candidate from their own connections/followers
 *    (never from the un-connected People discovery tab, Invitations, or Sent tabs).
 * 3. The recruiter MUST hold an active paid subscription to send interview invitations.
 */

const RECRUITER_ROLES = new Set(["recruiter", "employer"]);
const NON_CANDIDATE_ROLES = new Set([
  "recruiter",
  "employer",
  "company",
  "corporate",
  "admin",
  "super_admin",
]);
const CANDIDATE_ROLES = new Set([
  "jobseeker",
  "candidate",
  "seeker",
  "applicant",
]);

const PAID_PLAN_LABELS = {
  standard: "Standard Plan",
  premium: "Premium Plan",
  jumbo: "Jumbo Plan",
  starter: "Starter Plan",
  pro: "Pro Plan",
  enterprise: "Enterprise Plan",
  monthly: "Monthly Subscription",
  annual: "Annual Subscription",
  yearly: "Annual Subscription",
};

const NON_PAID_PLAN_TYPES = new Set([
  "free",
  "free_trial",
  "free_quota",
  "trial",
  "none",
]);

export function isRecruiterAccountRole(user) {
  if (!user || typeof user !== "object") return false;
  const role = String(user.role ?? "").trim().toLowerCase();
  return RECRUITER_ROLES.has(role);
}

export function isCandidateInviteTarget(targetUser) {
  if (!targetUser || typeof targetUser !== "object") return false;
  if (targetUser.id == null || targetUser.id === "") return false;
  if (targetUser.isCorporate === true || targetUser.is_corporate === true) {
    return false;
  }
  if (targetUser.isAdmin === true || targetUser.is_admin === true) {
    return false;
  }

  const role = String(targetUser.role ?? "").trim().toLowerCase();
  if (role) {
    if (NON_CANDIDATE_ROLES.has(role)) return false;
    if (CANDIDATE_ROLES.has(role)) return true;
    return false;
  }

  // Some lightweight follower/connection rows omit `role` prior to profile enrichment.
  return true;
}

function formatPlanLabel(planType) {
  const key = String(planType ?? "").trim().toLowerCase();
  if (!key || NON_PAID_PLAN_TYPES.has(key)) return null;
  if (PAID_PLAN_LABELS[key]) return PAID_PLAN_LABELS[key];
  return `${key.charAt(0).toUpperCase()}${key.slice(1)} Plan`;
}

/**
 * Strictly determine whether the recruiter has an active PAID subscription.
 * Free monthly ASE quota / free trial does NOT qualify as a paid subscription.
 */
export function resolveRecruiterSubscription(
  statusResponse = null,
  eligibilityResponse = null,
) {
  const statusRoot = statusResponse?.data ?? statusResponse ?? {};
  const eligRoot = eligibilityResponse?.data ?? eligibilityResponse ?? {};

  const subscription =
    statusRoot?.subscription ?? eligRoot?.subscription ?? null;
  const subStatus = String(subscription?.status ?? "").trim().toLowerCase();
  const subPlanType = String(
    subscription?.plan_type ??
      subscription?.planType ??
      eligRoot?.planType ??
      eligRoot?.plan_type ??
      "",
  )
    .trim()
    .toLowerCase();

  const accessType = String(eligRoot?.accessType ?? eligRoot?.access_type ?? "")
    .trim()
    .toLowerCase();

  const isPaidPlanType = !subPlanType || !NON_PAID_PLAN_TYPES.has(subPlanType);

  const activeFromSubscriptionObject =
    Boolean(subscription) && subStatus === "active" && isPaidPlanType;

  const activeFromStatusFlag =
    (statusRoot?.hasActiveSubscription === true ||
      statusRoot?.has_active_subscription === true) &&
    isPaidPlanType;

  const activeFromEligibility =
    (accessType === "subscription" ||
      eligRoot?.hasActiveSubscription === true ||
      eligRoot?.has_active_subscription === true) &&
    isPaidPlanType;

  const hasActiveSubscription = Boolean(
    activeFromSubscriptionObject || activeFromStatusFlag || activeFromEligibility,
  );

  const planName = hasActiveSubscription
    ? formatPlanLabel(subPlanType) || "Active Subscription"
    : null;

  return {
    hasActiveSubscription,
    planType: hasActiveSubscription ? subPlanType || "subscription" : null,
    planName,
    statusLabel: hasActiveSubscription
      ? planName
      : subStatus === "expired" || subStatus === "cancelled"
        ? "Subscription expired"
        : "No active subscription",
  };
}

/**
 * Enforces the connection-scoped search rule for recruiter interview invitations.
 */
export function canInviteConnectionCandidate({
  viewerIsRecruiter = false,
  viewerUserId = null,
  isFromConnections = false,
  hasActiveSearch = false,
  targetUser = null,
} = {}) {
  if (!viewerIsRecruiter) return false;
  if (!isFromConnections) return false;
  if (!hasActiveSearch) return false;
  if (!isCandidateInviteTarget(targetUser)) return false;

  if (
    viewerUserId != null &&
    String(viewerUserId) === String(targetUser.id)
  ) {
    return false;
  }

  return true;
}
