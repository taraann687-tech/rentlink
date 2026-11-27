/**
 * Next.js instrumentation hook — Sentry (SDK v9+) auto-instruments the app from
 * here. Both configs no-op until a DSN is present in the environment.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    await import("../sentry.server.config");
  }

  if (process.env.NEXT_RUNTIME === "edge") {
    await import("../sentry.edge.config");
  }
}
