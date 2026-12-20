import { describe, expect, it, vi } from "vitest";
import { greenmailConfigured, subscribeToGreenmail } from "./greenmail.js";

const config = {
  subscribeUrl: "https://api.example.com/api/v1/greenmail/forms/gmf_abcdefghijklmnopqrstuvwx/subscribe",
  formSecret: "gms_test_secret",
};

function reply(status: number, body: unknown) {
  return vi.fn(async () => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } }));
}

describe("greenmailConfigured", () => {
  it("needs both the subscribe address and the secret", () => {
    expect(greenmailConfigured(config)).toBe(true);
    expect(greenmailConfigured({ ...config, formSecret: "" })).toBe(false);
    expect(greenmailConfigured({ ...config, subscribeUrl: "" })).toBe(false);
  });
});

describe("subscribeToGreenmail", () => {
  it("posts JSON with the secret header and the visitor's plain IP", async () => {
    const fetchMock = reply(200, { status: "pending", message: "Almost done" });

    const result = await subscribeToGreenmail({ email: "listener@example.com", ip: "::ffff:203.0.113.9" }, config, fetchMock);

    expect(result).toEqual({ ok: true, status: "pending", message: "Almost done" });
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe(config.subscribeUrl);
    expect(init.method).toBe("POST");
    expect((init.headers as Record<string, string>)["X-Greenmail-Form-Secret"]).toBe("gms_test_secret");
    expect((init.headers as Record<string, string>).Accept).toBe("application/json");
    expect(JSON.parse(String(init.body))).toEqual({ email: "listener@example.com", ip: "203.0.113.9" });
  });

  it("reports an address that is already on the list", async () => {
    const result = await subscribeToGreenmail({ email: "a@example.com" }, config, reply(200, { status: "subscribed", message: "Already" }));
    expect(result).toMatchObject({ ok: true, status: "subscribed" });
  });

  it("maps GreenMail's errors", async () => {
    expect(await subscribeToGreenmail({ email: "x" }, config, reply(422, { message: "Please enter a valid email address." }))).toMatchObject({ ok: false, kind: "invalid" });
    expect(await subscribeToGreenmail({ email: "a@example.com" }, config, reply(429, {}))).toMatchObject({ ok: false, kind: "rate_limited" });
    expect(await subscribeToGreenmail({ email: "a@example.com" }, config, reply(403, { message: "Not allowed" }))).toEqual({
      ok: false,
      kind: "unavailable",
      message: "GreenMail answered 403: Not allowed",
    });
  });

  it("treats a network failure as unavailable", async () => {
    const failing = vi.fn(async () => {
      throw new TypeError("fetch failed");
    });
    expect(await subscribeToGreenmail({ email: "a@example.com" }, config, failing)).toMatchObject({ ok: false, kind: "unavailable" });
  });
});
