/** Preview text for conversation list (left sidebar). */
export function formatConversationPreview(conversation) {
  const text =
    conversation?.lastMessage?.trim() ||
    conversation?.last_message?.trim() ||
    '';
  if (text) {
    if (text.startsWith('[Pitch Inquiry')) {
      const firstLine = text.split('\n')[0];
      return firstLine.replace(/^\[Pitch Inquiry:\s*([^\]]+)\]\s*/, 'Pitch Inquiry ($1): ');
    }
    return text;
  }

  if (conversation?.hasAttachment || conversation?.has_attachment) {
    return 'Attachment';
  }

  return 'No messages yet';
}
