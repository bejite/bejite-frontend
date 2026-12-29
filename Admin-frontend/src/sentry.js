import * as Sentry from "@sentry/react";

const dsn = import.meta.env.VITE_SENTRY_DSN;
const WINDOW_MS = 60_000;
const MAX_EVENTS_PER_WINDOW = 8;
const sentAt = [];

function withinQuota() {
  const now = Date.now();
  while (sentAt.length && now - sentAt[0] > WINDOW_MS) sentAt.shift();
  if (sentAt.length >= MAX_EVENTS_PER_WINDOW) return false;
  sentAt.push(now);
  return true;
}

Sentry.init({
  dsn,
  enabled: Boolean(dsn),
  environment: import.meta.env.VITE_APP_ENV || import.meta.env.MODE,
  sendDefaultPii: false,
  tracesSampleRate: 0,
  ignoreErrors: [/ResizeObserver loop/i],
  denyUrls: [/app\.glitchtip\.com/i, /^chrome:\/\//i, /^chrome-extension:\/\//i],
  beforeBreadcrumb(breadcrumb) {
    if (breadcrumb.category === "ui.click" && breadcrumb.message) {
      breadcrumb.message = breadcrumb.message.replace(/\[(alt|title|aria-label)="[^"]*"\]/g, "");
    }
    return breadcrumb;
  },
  beforeSend(event) {
    if (!withinQuota()) return null;
    event.user = { ...event.user, ip_address: "0.0.0.0" };
    return event;
  },
});