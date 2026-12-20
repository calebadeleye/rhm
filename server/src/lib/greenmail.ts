import { env } from "../env.js";

/**
 * Newsletter sign-ups go to a GreenMail sign-up form (NAI TALK's own email
 * platform). GreenMail emails the listener a confirmation link (double
 * opt-in); once they click it they join the form's contact group, ready
 * for campaigns. Every campaign email carries an unsubscribe link.
 *
 * The form's secret stays on this server, so the browser never sees it. With
 * the secret, GreenMail rate-limits by the visitor's IP that we pass on,
 * rather than by this server's own address.
 *
 * Docs: naitalknew/docs/greenmail-signup-forms.md
 */
export interface GreenmailConfig {
  /** e.g. https://<api>/api/v1/greenmail/forms/gmf_…/subscribe */
  subscribeUrl: string;
  /** gms_… — never sent to the browser. */
  formSecret: string;
}

export type GreenmailResult =
  | { ok: true; status: "pending" | "subscribed"; message: string }
  | { ok: false; kind: "invalid" | "rate_limited" | "unavailable"; message: string };

export function greenmailConfigured(config: GreenmailConfig = env.greenmail): boolean {
  return Boolean(config.subscribeUrl && config.formSecret);
}

export async function subscribeToGreenmail(
  subscriber: { email: string; name?: string; ip?: string },
  config: GreenmailConfig = env.greenmail,
  fetchImpl: typeof fetch = fetch
): Promise<GreenmailResult> {
  let response: Response;
  try {
    response = await fetchImpl(config.subscribeUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        "X-Greenmail-Form-Secret": config.formSecret,
      },
      body: JSON.stringify({
        email: subscriber.email,
        ...(subscriber.name ? { name: subscriber.name } : {}),
        ...(subscriber.ip ? { ip: normaliseIp(subscriber.ip) } : {}),
      }),
      signal: AbortSignal.timeout(8_000),
    });
  } catch {
    return { ok: false, kind: "unavailable", message: "GreenMail could not be reached." };
  }

  const body = (await response.json().catch(() => ({}))) as { status?: string; message?: string };

  if (response.ok && (body.status === "pending" || body.status === "subscribed")) {
    return { ok: true, status: body.status, message: body.message ?? "" };
  }
  if (response.status === 422) {
    return { ok: false, kind: "invalid", message: body.message ?? "Please provide a valid email address." };
  }
  if (response.status === 429) {
    return { ok: false, kind: "rate_limited", message: "Too many sign-ups. Please try again in a minute." };
  }
  return {
    ok: false,
    kind: "unavailable",
    message: `GreenMail answered ${response.status}${body.message ? `: ${body.message}` : ""}`,
  };
}

/** Express gives IPv4 visitors as "::ffff:1.2.3.4"; GreenMail wants a plain address. */
function normaliseIp(ip: string): string {
  return ip.startsWith("::ffff:") ? ip.slice(7) : ip;
}
