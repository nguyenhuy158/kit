import { KEY_PATH } from "./contract";

const API_HOST = "us.i.posthog.com";
const ASSET_HOST = "us-assets.i.posthog.com";
const ASSET_PREFIX = "/static/";
const ROOT_DOMAIN = "huyab.cfd";
const FORBIDDEN = 403;
const REMOTE_CONFIG_PATH = /^\/array\/[^/]+\/config$/;
const UNLISTED_EVENTS_PATH = "/e/";
const STALE_BODY_HEADERS = ["content-length", "content-encoding"];

const COUNTED_PATHS: Record<string, string> = {
  [KEY_PATH]: "page",
  [UNLISTED_EVENTS_PATH]: "events",
};
const UNKNOWN_SITE = "other";

type HitCounter = {
  writeDataPoint(point: { blobs: string[]; indexes: string[] }): void;
};

export type AnalyticsEnv = { POSTHOG_KEY?: string; HITS?: HitCounter };

function countHit(request: Request, url: URL, env: AnalyticsEnv): void {
  const kind = COUNTED_PATHS[url.pathname];
  if (!kind || !env.HITS) return;
  const origin = request.headers.get("Origin");
  const site = isAllowedOrigin(origin)
    ? new URL(origin).hostname
    : UNKNOWN_SITE;
  env.HITS.writeDataPoint({ blobs: [site, kind], indexes: [site] });
}

function isAllowedOrigin(origin: string | null): origin is string {
  if (!origin) return false;
  try {
    const { protocol, hostname } = new URL(origin);
    return (
      protocol === "https:" &&
      (hostname === ROOT_DOMAIN || hostname.endsWith(`.${ROOT_DOMAIN}`))
    );
  } catch {
    return false;
  }
}

function keyResponse(request: Request, env: AnalyticsEnv): Response {
  const origin = request.headers.get("Origin");
  if (!env.POSTHOG_KEY || !isAllowedOrigin(origin)) {
    return new Response(null, {
      status: FORBIDDEN,
      headers: { Vary: "Origin" },
    });
  }
  return Response.json(
    { key: env.POSTHOG_KEY },
    {
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Cache-Control": "no-store",
        Vary: "Origin",
      },
    },
  );
}

function forward(request: Request, url: URL): Promise<Response> {
  const host = url.pathname.startsWith(ASSET_PREFIX) ? ASSET_HOST : API_HOST;
  const upstream = new URL(`${url.pathname}${url.search}`, `https://${host}`);
  const headers = new Headers(request.headers);
  headers.delete("cookie");
  return fetch(upstream, {
    method: request.method,
    headers,
    body: request.body,
    redirect: "manual",
  });
}

type RemoteConfig = { analytics?: { endpoint?: string } };

async function withUnlistedEventsPath(upstream: Response): Promise<Response> {
  if (!upstream.ok) return upstream;
  const config = (await upstream.json()) as RemoteConfig;
  if (config.analytics?.endpoint) {
    config.analytics.endpoint = UNLISTED_EVENTS_PATH;
  }
  const headers = new Headers(upstream.headers);
  for (const name of STALE_BODY_HEADERS) headers.delete(name);
  return Response.json(config, { status: upstream.status, headers });
}

export function handleAnalyticsRequest(
  request: Request,
  env: AnalyticsEnv,
): Response | Promise<Response> {
  const url = new URL(request.url);
  countHit(request, url, env);
  if (url.pathname === KEY_PATH) return keyResponse(request, env);
  if (request.method === "GET" && REMOTE_CONFIG_PATH.test(url.pathname)) {
    return forward(request, url).then(withUnlistedEventsPath);
  }
  return forward(request, url);
}
