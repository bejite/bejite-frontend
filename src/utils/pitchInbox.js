import messagingService from "../services/messagingService";
import { recordPitchCta } from "../services/pitchesApi";
import {
  notifyChatConversationUpdated,
  notifyNotificationsUnreadUpdated,
} from "./headerBadgeEvents";

export function getPitchCreatorId(pitch) {
  if (!pitch || typeof pitch !== "object") return null;
  const id =
    pitch.creator?.id ||
    pitch.creator?.userId ||
    pitch.creatorId ||
    pitch.userId ||
    pitch.user?.id ||
    pitch.ownerId ||
    null;
  return id ? String(id) : null;
}

export function isPitchOwner(pitch, currentUser) {
  const creatorId = getPitchCreatorId(pitch);
  const viewerId = currentUser?.id || currentUser?.userId || null;
  if (!creatorId || !viewerId) return false;
  return String(creatorId) === String(viewerId);
}

export function buildPitchSharePath(pitchId) {
  if (!pitchId) return "";
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "";
  return `${origin}/v/${encodeURIComponent(String(pitchId))}`;
}

export function buildPitchInquiryMessage(pitch, customNote = "") {
  const title = pitch?.headline?.trim() || "Your Pitch";
  const cta = pitch?.cta?.trim() || "Interested";
  const creatorName = pitch?.creator?.name?.trim() || "there";
  const sectors = Array.isArray(pitch?.targetSectors) && pitch.targetSectors.length > 0
    ? pitch.targetSectors
    : Array.isArray(pitch?.industries)
      ? pitch.industries
      : [];
  const sectorLine = sectors.length > 0 ? `Sectors: ${sectors.join(", ")}` : "";
  const link = buildPitchSharePath(pitch?.id);

  const lines = [
    `[Pitch Inquiry: ${cta}] "${title}"`,
    customNote?.trim() ||
      `Hi ${creatorName}, I clicked "${cta}" on your Pitch and would like to continue the discussion here in your inbox.`,
  ];
  if (sectorLine) lines.push(sectorLine);
  if (link) lines.push(`Pitch link: ${link}`);
  return lines.join("\n");
}

export function parsePitchReferenceFromMessage(content = "") {
  if (!content || typeof content !== "string") return null;

  const inquiryMatch = content.match(
    /^\[Pitch Inquiry:\s*([^\]]+)\]\s*"([^"]+)"/i
  );
  const vLinkMatch = content.match(/\/v\/([A-Za-z0-9_-]+)/);
  const queryLinkMatch = content.match(/\/pitch\?(?:[^#\s]*&)?id=([A-Za-z0-9_-]+)/);

  const pitchId = vLinkMatch?.[1] || queryLinkMatch?.[1] || null;
  if (!inquiryMatch && !pitchId) return null;

  return {
    isPitchInquiry: Boolean(inquiryMatch),
    cta: inquiryMatch?.[1]?.trim() || null,
    headline: inquiryMatch?.[2]?.trim() || null,
    pitchId,
  };
}

function getNotifiedStorageKey(viewerId, pitchId) {
  return `bejite_pitch_inbox_notified:${viewerId || "anon"}:${pitchId}`;
}

function hasAlreadyNotifiedSession(viewerId, pitchId) {
  if (typeof window === "undefined" || !pitchId) return false;
  try {
    return Boolean(
      window.sessionStorage.getItem(getNotifiedStorageKey(viewerId, pitchId))
    );
  } catch {
    return false;
  }
}

function markNotifiedSession(viewerId, pitchId, conversationId) {
  if (typeof window === "undefined" || !pitchId) return;
  try {
    window.sessionStorage.setItem(
      getNotifiedStorageKey(viewerId, pitchId),
      String(conversationId || "1")
    );
  } catch {
    // ignore storage errors
  }
}

function getStoredConversationForPitch(viewerId, pitchId) {
  if (typeof window === "undefined" || !pitchId) return null;
  try {
    const val = window.sessionStorage.getItem(
      getNotifiedStorageKey(viewerId, pitchId)
    );
    return val && val !== "1" ? val : null;
  } catch {
    return null;
  }
}

export async function notifyCreatorInboxOnPitchClick(
  pitch,
  currentUser,
  options = {}
) {
  if (!pitch?.id) {
    return { sent: false, isOwner: false, conversationId: null };
  }

  if (isPitchOwner(pitch, currentUser)) {
    return { sent: false, isOwner: true, conversationId: null };
  }

  const creatorId = getPitchCreatorId(pitch);
  if (!creatorId) {
    return { sent: false, isOwner: false, conversationId: null };
  }

  const viewerId = currentUser?.id || currentUser?.userId || "anon";

  try {
    const conversation = await messagingService.startConversation(creatorId);
    const conversationId = conversation?.id ? String(conversation.id) : null;

    if (!conversationId) {
      return { sent: false, isOwner: false, conversationId: null };
    }

    const alreadyNotified = hasAlreadyNotifiedSession(viewerId, pitch.id);
    if (!alreadyNotified || options.forceSend) {
      await messagingService.sendMessage(
        conversationId,
        buildPitchInquiryMessage(pitch, options.customNote)
      );
      markNotifiedSession(viewerId, pitch.id, conversationId);
      notifyChatConversationUpdated({
        conversationId,
        pitchId: pitch.id,
      });
      notifyNotificationsUnreadUpdated();
      return { sent: true, isOwner: false, conversationId };
    }

    const storedConvId =
      getStoredConversationForPitch(viewerId, pitch.id) || conversationId;
    return { sent: false, alreadyNotified: true, isOwner: false, conversationId: storedConvId };
  } catch (err) {
    return { sent: false, isOwner: false, conversationId: null, error: err };
  }
}

export function buildChatsUrlForPitch({ conversationId, pitchId } = {}) {
  const params = new URLSearchParams();
  if (conversationId) params.set("conversation", String(conversationId));
  if (pitchId) params.set("pitchId", String(pitchId));
  const qs = params.toString();
  return qs ? `/chats?${qs}` : "/chats";
}

export async function openPitchDiscussionInInbox({
  navigate,
  pitch,
  currentUser,
  recordCta = false,
  customNote = "",
} = {}) {
  if (!pitch?.id) return null;

  const owner = isPitchOwner(pitch, currentUser);
  if (!owner && recordCta) {
    try {
      await recordPitchCta(pitch.id);
    } catch {
      // Best-effort CTA recording when opening inbox discussion directly
    }
  }

  const result = owner
    ? { sent: false, isOwner: true, conversationId: null }
    : await notifyCreatorInboxOnPitchClick(pitch, currentUser, { customNote });

  const targetUrl = buildChatsUrlForPitch({
    conversationId: result.conversationId,
    pitchId: pitch.id,
  });

  if (typeof navigate === "function") {
    navigate(targetUrl, {
      state: {
        openConversationId: result.conversationId || undefined,
        pitchContext: pitch,
      },
    });
  }

  return result;
}

export function isPitchNotification(notification) {
  if (!notification || typeof notification !== "object") return false;
  const type = String(
    notification.type || notification.event || notification.kind || ""
  ).toLowerCase();
  const entityType = String(
    notification.entity_type || notification.entityType || ""
  ).toLowerCase();
  const data = notification.data || notification.metadata || {};

  return (
    type.includes("pitch") ||
    entityType === "pitch" ||
    Boolean(data?.pitchId || data?.pitch_id || notification.pitchId)
  );
}

export async function resolvePitchNotificationInboxUrl(notification) {
  if (!isPitchNotification(notification)) return null;
  const data = notification.data || notification.metadata || {};
  const pitchId = data.pitchId || data.pitch_id || notification.pitchId || null;
  let conversationId =
    data.conversationId ||
    data.conversation_id ||
    notification.conversationId ||
    notification.conversation_id ||
    null;

  if (!conversationId) {
    const actorId =
      notification.sender?.id ||
      notification.actor?.id ||
      data.senderId ||
      data.actorId ||
      data.userId ||
      data.viewerId ||
      notification.actorId ||
      notification.senderId ||
      null;

    if (actorId) {
      try {
        const conv = await messagingService.startConversation(actorId);
        if (conv?.id) conversationId = String(conv.id);
      } catch {
        // Fallback to pitch link or /chats
      }
    }
  }

  if (conversationId) {
    return buildChatsUrlForPitch({ conversationId, pitchId });
  }
  if (pitchId) {
    return `/pitch?id=${encodeURIComponent(String(pitchId))}`;
  }
  return "/chats";
}
