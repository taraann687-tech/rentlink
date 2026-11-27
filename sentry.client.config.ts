/**
 * Sentry client instrumentation (browser). Inert until NEXT_PUBLIC_SENTRY_DSN
 * is set in the environment — no network calls are made without it.
 */
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.NEXT_PUBLIC_SENTRY_DSN ?? process.env.SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0.2,
    replaysSessionSampleRate: 0,
    replaysOnErrorSampleRate: 0.2,
    beforeSend(event) {
      // Never upload message bodies or phone numbers.
      if (event.request?.data) delete event.request.data;
      return event;
    },
  });
}
