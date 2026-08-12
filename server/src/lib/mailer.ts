import nodemailer, { type Transporter } from "nodemailer";
import { env } from "../env.js";
import { logger } from "./logger.js";

let transporter: Transporter | null | undefined;

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;
  if (!env.smtp.host || !env.smtp.user || !env.smtp.pass) {
    transporter = null;
    return transporter;
  }
  transporter = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.secure,
    auth: { user: env.smtp.user, pass: env.smtp.pass },
  });
  return transporter;
}

interface NotificationEmail {
  subject: string;
  text: string;
  /** Submitter's own address, if given — lets a reply from the recipient's
   * inbox go straight back to them instead of to the sending mailbox. */
  replyTo?: string;
}

/**
 * Sends a form-submission notification. No-ops (with a warning log) when
 * SMTP isn't configured, rather than throwing — the record is already
 * persisted by the caller via appendRecord(), so a missing/broken mail
 * config should never turn into a failed submission for the visitor.
 */
export async function sendNotificationEmail({ subject, text, replyTo }: NotificationEmail): Promise<void> {
  const to = env.contactRecipientEmail;
  const transport = getTransporter();
  if (!transport || !to) {
    logger.warn("Email notification skipped: SMTP not configured", { subject });
    return;
  }

  await transport.sendMail({
    from: `"Redemption Radio Website" <${env.smtp.user}>`,
    to,
    replyTo: replyTo || undefined,
    subject,
    text,
  });
}
