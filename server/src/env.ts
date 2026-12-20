import "dotenv/config";

function required(name: string, fallback?: string): string {
  const value = process.env[name] ?? fallback;
  if (value === undefined) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? "development",

  azuracastBaseUrl: required("AZURACAST_BASE_URL"),
  azuracastStationShortcode: required("AZURACAST_STATION_SHORTCODE"),
  // Never sent to the browser. Only used server-side for endpoints that
  // require authentication; the public nowplaying endpoint does not need it.
  azuracastApiKey: process.env.AZURACAST_API_KEY ?? "",

  allowedOrigins: (process.env.ALLOWED_ORIGINS ?? "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),

  // Where contact/prayer-request notifications are sent. Not a secret —
  // just a mailbox address — so it's safe to default it.
  contactRecipientEmail: process.env.CONTACT_RECIPIENT_EMAIL ?? "redemptionhourorg@gmail.com",

  // Newsletter sign-ups go to a GreenMail sign-up form (see
  // src/lib/greenmail.ts). Both values come from GreenMail → Campaigns →
  // Sign-up forms. Left blank, sign-ups are only stored on disk (dev).
  greenmail: {
    subscribeUrl: process.env.GREENMAIL_SUBSCRIBE_URL ?? "",
    formSecret: process.env.GREENMAIL_FORM_SECRET ?? "",
  },

  // SMTP credentials for outbound form notifications. Left blank in an
  // unconfigured environment; sendNotificationEmail() no-ops (and logs a
  // warning) rather than throwing when these aren't set, so form
  // submissions keep working (and still get persisted to disk) even
  // without email configured.
  smtp: {
    host: process.env.SMTP_HOST ?? "",
    port: Number(process.env.SMTP_PORT ?? 465),
    secure: (process.env.SMTP_SECURE ?? "true") === "true",
    user: process.env.SMTP_USER ?? "",
    pass: process.env.SMTP_PASS ?? "",
  },
} as const;
