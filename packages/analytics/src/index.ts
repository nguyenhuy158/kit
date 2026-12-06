import { DEFAULT_PROXY, KEY_PATH, PROJECT_KEY_PREFIX } from "./contract";

const UI_HOST = "https://us.posthog.com";
const EXTENSION_ROOTS = 'html > :not(head, body), body > [id*="ejoy" i]';

type PostHogClient = {
  init: (key: string, config: Record<string, unknown>) => unknown;
  identify: (id: string, properties: Record<string, unknown>) => void;
  reset: () => void;
};

export type AnalyticsUser = {
  id: string;
  name: string;
  email?: string | null;
};

let started: Promise<PostHogClient | null> = Promise.resolve(null);

export type AnalyticsOptions = {
  proxy?: string;
  fetchKey?: (url: string) => Promise<Response>;
  loadPostHog?: () => Promise<PostHogClient>;
};

async function loadPostHogJs(): Promise<PostHogClient> {
  const [posthog] = await Promise.all([
    import("posthog-js"),
    import("posthog-js/dist/posthog-recorder"),
  ]);
  return posthog.default;
}

async function readKey(
  url: string,
  fetchKey: (url: string) => Promise<Response>,
): Promise<string | null> {
  try {
    const response = await fetchKey(url);
    if (!response.ok) return null;
    const body: unknown = await response.json();
    const key = (body as { key?: unknown } | null)?.key;
    return typeof key === "string" && key.startsWith(PROJECT_KEY_PREFIX)
      ? key
      : null;
  } catch {
    return null;
  }
}

async function start(
  proxy: string,
  fetchKey: (url: string) => Promise<Response>,
  loadPostHog: () => Promise<PostHogClient>,
): Promise<PostHogClient | null> {
  const key = await readKey(`${proxy}${KEY_PATH}`, fetchKey);
  if (!key) return null;
  const posthog = await loadPostHog();
  posthog.init(key, {
    api_host: proxy,
    ui_host: UI_HOST,
    person_profiles: "identified_only",
    capture_pageview: "history_change",
    disable_external_dependency_loading: true,
    session_recording: { blockSelector: EXTENSION_ROOTS },
  });
  return posthog;
}

export async function initAnalytics({
  proxy = DEFAULT_PROXY,
  fetchKey = (url) => fetch(url),
  loadPostHog = loadPostHogJs,
}: AnalyticsOptions = {}): Promise<boolean> {
  started = start(proxy, fetchKey, loadPostHog);
  return (await started) !== null;
}

export async function identifyUser({
  id,
  name,
  email,
}: AnalyticsUser): Promise<void> {
  (await started)?.identify(id, { name, email: email ?? undefined });
}

export async function resetUser(): Promise<void> {
  (await started)?.reset();
}
