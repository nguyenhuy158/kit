import { KEY_PATH } from "./contract";

const API_HOST = "us.i.posthog.com";
const ASSET_HOST = "us-assets.i.posthog.com";
const ASSET_PREFIX = "/static/";
const ROOT_DOMAIN = "huyab.cfd";
const KEY_MAX_AGE_SECONDS = 300;
const FORBIDDEN = 403;

export type AnalyticsEnv = { POSTHOG_KEY?: string };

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
        "Cache-Control": `private, max-age=${KEY_MAX_AGE_SECONDS}`,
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

export function handleAnalyticsRequest(
  request: Request,
  env: AnalyticsEnv,
): Response | Promise<Response> {
  const url = new URL(request.url);
  if (url.pathname === KEY_PATH) return keyResponse(request, env);
  return forward(request, url);
}
