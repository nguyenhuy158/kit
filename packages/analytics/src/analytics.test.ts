import { afterEach, describe, expect, it, vi } from "vitest";
import { identifyUser, initAnalytics, resetUser } from "./index";
import { handleAnalyticsRequest } from "./worker";

const KEY = "phc_test";
const PROXY = "https://ph.example";

function client() {
  return { init: vi.fn(), identify: vi.fn(), reset: vi.fn() };
}

describe("initAnalytics", () => {
  it("reads the key from the proxy and sends events through it", async () => {
    const posthog = client();
    const fetchKey = vi.fn().mockResolvedValue(Response.json({ key: KEY }));

    const started = await initAnalytics({
      proxy: PROXY,
      fetchKey,
      loadPostHog: async () => posthog,
    });

    expect(started).toBe(true);
    expect(fetchKey).toHaveBeenCalledWith(`${PROXY}/key`);
    expect(posthog.init).toHaveBeenCalledWith(
      KEY,
      expect.objectContaining({
        api_host: PROXY,
        disable_external_dependency_loading: true,
        session_recording: {
          blockSelector: expect.stringContaining("html > :not(head, body)"),
        },
      }),
    );
  });

  it.each([
    [
      "a refused key",
      () => Promise.resolve(new Response(null, { status: 403 })),
    ],
    ["a network error", () => Promise.reject(new TypeError("blocked"))],
    [
      "a value that is not a project key",
      () => Promise.resolve(Response.json({ key: "x" })),
    ],
  ])("sends nothing after %s", async (_, fetchKey) => {
    const posthog = client();
    const loadPostHog = vi.fn(async () => posthog);

    expect(await initAnalytics({ proxy: PROXY, fetchKey, loadPostHog })).toBe(
      false,
    );
    expect(loadPostHog).not.toHaveBeenCalled();
  });
});

describe("identifyUser", () => {
  it("names the signed-in person and forgets them on sign-out", async () => {
    const posthog = client();
    await initAnalytics({
      proxy: PROXY,
      fetchKey: async () => Response.json({ key: KEY }),
      loadPostHog: async () => posthog,
    });

    await identifyUser({ id: "u1", name: "An", email: "an@example.com" });
    await resetUser();

    expect(posthog.identify).toHaveBeenCalledWith("u1", {
      name: "An",
      email: "an@example.com",
    });
    expect(posthog.reset).toHaveBeenCalled();
  });

  it("does nothing when analytics did not start", async () => {
    const posthog = client();
    await initAnalytics({
      proxy: PROXY,
      fetchKey: async () => new Response(null, { status: 403 }),
      loadPostHog: async () => posthog,
    });

    await identifyUser({ id: "u1", name: "An" });

    expect(posthog.identify).not.toHaveBeenCalled();
  });
});

describe("handleAnalyticsRequest", () => {
  afterEach(() => vi.unstubAllGlobals());

  function keyRequest(origin?: string) {
    return new Request("https://ph.huyab.cfd/key", {
      headers: origin ? { Origin: origin } : {},
    });
  }

  it("gives the key to a huyab.cfd page", async () => {
    const origin = "https://chiakeo.huyab.cfd";
    const response = await handleAnalyticsRequest(keyRequest(origin), {
      POSTHOG_KEY: KEY,
    });

    expect(response.status).toBe(200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe(origin);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(await response.json()).toEqual({ key: KEY });
  });

  it.each([
    ["no origin", undefined],
    ["a local page", "http://localhost:5173"],
    ["another site", "https://evil-huyab.cfd"],
    ["plain http", "http://notes.huyab.cfd"],
  ])("refuses the key for %s", async (_, origin) => {
    const response = await handleAnalyticsRequest(keyRequest(origin), {
      POSTHOG_KEY: KEY,
    });

    expect(response.status).toBe(403);
  });

  it("refuses the key when the secret is missing", async () => {
    const response = await handleAnalyticsRequest(
      keyRequest("https://notes.huyab.cfd"),
      {},
    );

    expect(response.status).toBe(403);
  });

  it("forwards events to the API host and assets to the asset host", async () => {
    const upstream = vi.fn().mockResolvedValue(new Response("ok"));
    vi.stubGlobal("fetch", upstream);

    await handleAnalyticsRequest(
      new Request("https://ph.huyab.cfd/e/?v=1", {
        method: "POST",
        body: "{}",
        headers: { cookie: "huyab_sso=secret" },
      }),
      { POSTHOG_KEY: KEY },
    );
    await handleAnalyticsRequest(
      new Request("https://ph.huyab.cfd/static/array.js"),
      {},
    );

    const [[eventUrl, eventInit], [assetUrl]] = upstream.mock.calls as [
      [URL, RequestInit],
      [URL],
    ];
    expect(String(eventUrl)).toBe("https://us.i.posthog.com/e/?v=1");
    expect(eventInit.method).toBe("POST");
    expect(new Headers(eventInit.headers).has("cookie")).toBe(false);
    expect(String(assetUrl)).toBe(
      "https://us-assets.i.posthog.com/static/array.js",
    );
  });

  it("counts page loads and event batches per site", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("ok")));
    const HITS = { writeDataPoint: vi.fn() };
    const origin = { Origin: "https://games.huyab.cfd" };

    await handleAnalyticsRequest(
      new Request("https://ph.huyab.cfd/key", { headers: origin }),
      { POSTHOG_KEY: KEY, HITS },
    );
    await handleAnalyticsRequest(
      new Request("https://ph.huyab.cfd/e/", {
        method: "POST",
        body: "{}",
        headers: origin,
      }),
      { HITS },
    );
    await handleAnalyticsRequest(
      new Request("https://ph.huyab.cfd/s/", { method: "POST", body: "{}" }),
      { HITS },
    );

    expect(HITS.writeDataPoint.mock.calls).toEqual([
      [{ blobs: ["games.huyab.cfd", "page"], indexes: ["games.huyab.cfd"] }],
      [{ blobs: ["games.huyab.cfd", "events"], indexes: ["games.huyab.cfd"] }],
    ]);
  });

  it("passes a HEAD request for the config through unchanged", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null)));

    const response = await handleAnalyticsRequest(
      new Request(`https://ph.huyab.cfd/array/${KEY}/config`, {
        method: "HEAD",
      }),
      {},
    );

    expect(response.status).toBe(200);
  });

  it("points events away from the path ad blockers list", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        Response.json({
          analytics: { endpoint: "/i/v0/e/" },
          sessionRecording: { endpoint: "/s/" },
        }),
      ),
    );

    const response = await handleAnalyticsRequest(
      new Request(`https://ph.huyab.cfd/array/${KEY}/config`),
      {},
    );

    expect(await response.json()).toEqual({
      analytics: { endpoint: "/e/" },
      sessionRecording: { endpoint: "/s/" },
    });
  });
});
