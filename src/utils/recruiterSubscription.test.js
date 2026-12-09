import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  isRecruiterAccountRole,
  isCandidateInviteTarget,
  resolveRecruiterSubscription,
  canInviteConnectionCandidate,
} from "./recruiterSubscription.js";

describe("isRecruiterAccountRole & isCandidateInviteTarget", () => {
  it("recognizes recruiter and employer roles only", () => {
    assert.equal(isRecruiterAccountRole({ role: "recruiter" }), true);
    assert.equal(isRecruiterAccountRole({ role: "EMPLOYER" }), true);
    assert.equal(isRecruiterAccountRole({ role: "jobseeker" }), false);
    assert.equal(isRecruiterAccountRole(null), false);
  });

  it("allows jobseeker/candidate targets and rejects recruiters/corporate/admins", () => {
    assert.equal(
      isCandidateInviteTarget({ id: "1", role: "jobseeker" }),
      true,
    );
    assert.equal(
      isCandidateInviteTarget({ id: "2", role: "candidate" }),
      true,
    );
    assert.equal(
      isCandidateInviteTarget({ id: "3", role: "recruiter" }),
      false,
    );
    assert.equal(
      isCandidateInviteTarget({ id: "4", role: "employer" }),
      false,
    );
    assert.equal(
      isCandidateInviteTarget({ id: "5", isCorporate: true }),
      false,
    );
    assert.equal(
      isCandidateInviteTarget({ id: "6", role: "admin" }),
      false,
    );
  });
});

describe("resolveRecruiterSubscription", () => {
  it("returns active paid subscription when subscription.status is active", () => {
    const result = resolveRecruiterSubscription(
      {
        success: true,
        subscription: { plan_type: "premium", status: "active" },
      },
      { eligible: true, accessType: "subscription" },
    );

    assert.equal(result.hasActiveSubscription, true);
    assert.equal(result.planType, "premium");
    assert.equal(result.planName, "Premium Plan");
  });

  it("does NOT count free trial or monthly free quota as an active paid subscription", () => {
    const result = resolveRecruiterSubscription(
      {
        success: true,
        subscription: null,
        freeQuota: { searchesRemaining: 2, exhausted: false },
      },
      { eligible: true, accessType: "free_trial" },
    );

    assert.equal(result.hasActiveSubscription, false);
    assert.equal(result.planName, null);
  });

  it("fails closed when subscription is expired or API returned null", () => {
    const expired = resolveRecruiterSubscription(
      { subscription: { plan_type: "standard", status: "expired" } },
      { eligible: false, accessType: "none" },
    );
    assert.equal(expired.hasActiveSubscription, false);
    assert.equal(expired.statusLabel, "Subscription expired");

    const empty = resolveRecruiterSubscription(null, null);
    assert.equal(empty.hasActiveSubscription, false);
  });
});

describe("canInviteConnectionCandidate", () => {
  const candidate = { id: "cand-1", role: "jobseeker", name: "Ada Eze" };
  const otherRecruiter = { id: "rec-2", role: "recruiter", name: "Kelechi" };

  it("allows invite ONLY when recruiter searches out a candidate from their connections", () => {
    assert.equal(
      canInviteConnectionCandidate({
        viewerIsRecruiter: true,
        viewerUserId: "rec-1",
        isFromConnections: true,
        hasActiveSearch: true,
        targetUser: candidate,
      }),
      true,
    );
  });

  it("blocks invite when not actively searching connections", () => {
    assert.equal(
      canInviteConnectionCandidate({
        viewerIsRecruiter: true,
        viewerUserId: "rec-1",
        isFromConnections: true,
        hasActiveSearch: false,
        targetUser: candidate,
      }),
      false,
    );
  });

  it("blocks invite on People discovery tab (not from connections)", () => {
    assert.equal(
      canInviteConnectionCandidate({
        viewerIsRecruiter: true,
        viewerUserId: "rec-1",
        isFromConnections: false,
        hasActiveSearch: true,
        targetUser: candidate,
      }),
      false,
    );
  });

  it("blocks invite for jobseeker viewers or recruiter targets or self", () => {
    assert.equal(
      canInviteConnectionCandidate({
        viewerIsRecruiter: false,
        viewerUserId: "js-1",
        isFromConnections: true,
        hasActiveSearch: true,
        targetUser: candidate,
      }),
      false,
    );
    assert.equal(
      canInviteConnectionCandidate({
        viewerIsRecruiter: true,
        viewerUserId: "rec-1",
        isFromConnections: true,
        hasActiveSearch: true,
        targetUser: otherRecruiter,
      }),
      false,
    );
    assert.equal(
      canInviteConnectionCandidate({
        viewerIsRecruiter: true,
        viewerUserId: "cand-1",
        isFromConnections: true,
        hasActiveSearch: true,
        targetUser: candidate,
      }),
      false,
    );
  });
});
