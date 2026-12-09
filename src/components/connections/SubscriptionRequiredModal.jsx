import React, { useEffect } from "react";
import { RxCross1 } from "react-icons/rx";
import { FaLock, FaCrown, FaCheckCircle } from "react-icons/fa";

const SubscriptionRequiredModal = ({
  isOpen,
  onClose,
  candidateName = "",
  candidateTitle = "",
  statusLabel = "No active subscription",
  onViewPlans,
  onManageSubscription,
}) => {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose?.();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="subscription-required-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="bg-white rounded-2xl w-full max-w-md shadow-2xl border border-gray-100 overflow-hidden my-auto">
        <div className="bg-gradient-to-r from-[#1A3E32] to-[#16730F] px-5 py-4 text-white flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <FaLock className="h-4 w-4 text-[#FFB547]" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                Recruiter Subscription Required
              </p>
              <h2
                id="subscription-required-modal-title"
                className="text-base sm:text-lg font-bold leading-snug"
              >
                Subscribe to Invite Candidates
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close subscription required modal"
            className="p-1.5 rounded-lg hover:bg-white/15 transition-colors cursor-pointer shrink-0"
          >
            <RxCross1 className="w-4 h-4 text-white" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {candidateName && (
            <div className="rounded-xl bg-[#F6F8F6] border border-[#16730F]/15 px-3.5 py-2.5">
              <p className="text-xs text-gray-500">Selected candidate</p>
              <p className="text-sm font-semibold text-[#1A3E32] truncate">
                {candidateName}
              </p>
              {candidateTitle && (
                <p className="text-xs text-gray-600 truncate">{candidateTitle}</p>
              )}
            </div>
          )}

          <p className="text-sm text-gray-600 leading-relaxed">
            An active Bejite recruiter subscription is required before you can
            send interview invitations to candidates found in your connections.
          </p>

          <div className="rounded-xl bg-amber-50 border border-amber-200/80 px-3.5 py-2.5 flex items-center gap-2 text-xs text-amber-900">
            <FaCrown className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>
              Current status: <strong className="font-semibold">{statusLabel}</strong>
            </span>
          </div>

          <ul className="space-y-2 text-xs sm:text-sm text-gray-700">
            <li className="flex items-start gap-2">
              <FaCheckCircle className="h-4 w-4 text-[#16730F] mt-0.5 shrink-0" />
              <span>
                Send direct online or in-person interview invitations to
                candidates in your connections
              </span>
            </li>
            <li className="flex items-start gap-2">
              <FaCheckCircle className="h-4 w-4 text-[#16730F] mt-0.5 shrink-0" />
              <span>
                Track responses and link invites to your active recruitment
                exercises
              </span>
            </li>
            <li className="flex items-start gap-2">
              <FaCheckCircle className="h-4 w-4 text-[#16730F] mt-0.5 shrink-0" />
              <span>
                Unlock full Advanced Search Engine (ASE) recruiting benefits
              </span>
            </li>
          </ul>

          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => {
                onClose?.();
                onViewPlans?.();
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-[#16730F] hover:bg-[#145a0c] text-white font-semibold text-sm transition-colors shadow-xs cursor-pointer"
            >
              View Subscription Plans
            </button>
            <div className="flex gap-2">
              {onManageSubscription && (
                <button
                  type="button"
                  onClick={() => {
                    onClose?.();
                    onManageSubscription?.();
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl border border-[#1A3E32]/25 text-[#1A3E32] hover:bg-[#F6F8F6] font-medium text-xs sm:text-sm transition-colors cursor-pointer"
                >
                  Manage Subscription
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-2.5 px-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 font-medium text-xs sm:text-sm transition-colors cursor-pointer"
              >
                Not Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SubscriptionRequiredModal;
