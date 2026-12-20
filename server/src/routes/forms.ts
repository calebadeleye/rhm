import { Router } from "express";
import { appendRecord } from "../lib/storage.js";
import { logger } from "../lib/logger.js";
import { sendNotificationEmail } from "../lib/mailer.js";
import { greenmailConfigured, subscribeToGreenmail } from "../lib/greenmail.js";
import {
  contactSchema,
  favoriteSchema,
  isHoneypotTripped,
  newsletterSchema,
  prayerRequestSchema,
  testimonySchema,
} from "../validation/schemas.js";

export const formsRouter = Router();

formsRouter.post("/newsletter", async (req, res) => {
  const parsed = newsletterSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Please provide a valid email address." });
    return;
  }
  if (isHoneypotTripped(parsed.data)) {
    res.status(200).json({ ok: true });
    return;
  }

  if (!greenmailConfigured()) {
    // Unconfigured (e.g. local development): keep the old on-disk record.
    try {
      await appendRecord("newsletter.jsonl", { email: parsed.data.email });
      res.status(200).json({ ok: true, status: "subscribed" });
    } catch (error) {
      logger.error("Failed to store newsletter signup", error);
      res.status(500).json({ message: "Something went wrong. Please try again." });
    }
    return;
  }

  const result = await subscribeToGreenmail({ email: parsed.data.email, ip: req.ip });
  if (result.ok) {
    res.status(200).json({ ok: true, status: result.status });
    return;
  }
  if (result.kind === "invalid") {
    res.status(400).json({ message: "Please provide a valid email address." });
    return;
  }
  if (result.kind === "rate_limited") {
    res.status(429).json({ message: result.message });
    return;
  }
  logger.error("GreenMail newsletter sign-up failed", result.message);
  res.status(502).json({ message: "We couldn't sign you up just now. Please try again shortly." });
});

formsRouter.post("/contact", async (req, res) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Please check your form details and try again." });
    return;
  }
  if (isHoneypotTripped(parsed.data)) {
    res.status(200).json({ ok: true });
    return;
  }

  try {
    const { website: _website, ...record } = parsed.data;
    await appendRecord("contact.jsonl", record);
    try {
      await sendNotificationEmail({
        subject: `New contact message: ${record.subject}`,
        text: [
          `Name: ${record.name}`,
          `Email: ${record.email}`,
          `Phone: ${record.phone || "—"}`,
          "",
          record.message,
        ].join("\n"),
        replyTo: record.email,
      });
    } catch (error) {
      logger.error("Failed to send contact email notification", error);
    }
    res.status(200).json({ ok: true });
  } catch (error) {
    logger.error("Failed to store contact message", error);
    res.status(500).json({ message: "Something went wrong. Please try again." });
  }
});

formsRouter.post("/prayer-requests", async (req, res) => {
  const parsed = prayerRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Please check your form details and try again." });
    return;
  }
  if (isHoneypotTripped(parsed.data)) {
    res.status(200).json({ ok: true });
    return;
  }

  try {
    const { website: _website, ...record } = parsed.data;
    // Prayer requests are private — never exposed via any public API route.
    await appendRecord("prayer-requests.jsonl", record);
    try {
      await sendNotificationEmail({
        subject: `New prayer request${record.anonymous ? " (anonymous)" : ""} — ${record.category}`,
        text: [
          `Name: ${record.anonymous ? "Anonymous" : record.name || "—"}`,
          `Email: ${record.email || "—"}`,
          `Phone: ${record.phone || "—"}`,
          `Category: ${record.category}`,
          "",
          record.request,
        ].join("\n"),
        replyTo: record.email || undefined,
      });
    } catch (error) {
      logger.error("Failed to send prayer request email notification", error);
    }
    res.status(200).json({ ok: true });
  } catch (error) {
    logger.error("Failed to store prayer request", error);
    res.status(500).json({ message: "Something went wrong. Please try again." });
  }
});

formsRouter.post("/testimonies", async (req, res) => {
  const parsed = testimonySchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Please share a little more detail." });
    return;
  }
  if (isHoneypotTripped(parsed.data)) {
    res.status(200).json({ ok: true });
    return;
  }

  try {
    const { website: _website, ...record } = parsed.data;
    // Stored as "pending" — never published automatically. A moderator
    // reviews server/data/testimonies.jsonl and promotes approved entries
    // into src/data/testimonies.ts (or a future admin backend).
    await appendRecord("testimonies.jsonl", { ...record, status: "pending" });
    res.status(200).json({ ok: true });
  } catch (error) {
    logger.error("Failed to store testimony submission", error);
    res.status(500).json({ message: "Something went wrong. Please try again." });
  }
});

formsRouter.post("/favorites", async (req, res) => {
  const parsed = favoriteSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ message: "Please provide a track title." });
    return;
  }
  if (isHoneypotTripped(parsed.data)) {
    res.status(200).json({ ok: true });
    return;
  }

  try {
    const { website: _website, ...record } = parsed.data;
    await appendRecord("favorites.jsonl", record);
    res.status(200).json({ ok: true });
  } catch (error) {
    logger.error("Failed to store favorite", error);
    res.status(500).json({ message: "Something went wrong. Please try again." });
  }
});
