/**
 * Sentry server instrumentation (Node). Inert until SENTRY_DSN is set.
 */
import * as Sentry from "@sentry/nextjs";

const dsn = process.env.SENTRY_DSN ?? process.env.NEXT_PUBLIC_SENTRY_DSN;

if (dsn) {
  Sentry.init({
    dsn,
    tracesSampleRate: 0.1,
    // PII is redacted by default by the SDK; keep personal data out of breadcrumbs.
    beforeBreadcrumb(breadcrumb) {
      if (breadcrumb.category === "console") return null;
      return breadcrumb;
    },
  });
}
