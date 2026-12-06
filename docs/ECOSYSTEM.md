# huyab.cfd ecosystem map

How the repos under `personal-projects/` relate to each other: who calls whom, which
contracts they share, and where `kit` fits. Every relationship cites the file that
proves it (paths are relative to `personal-projects/`). Snapshot taken 2026-10-03, databases updated 2026-11-19; when
a cited file changes, update this map in the same change.

For a quick picture, see [ECOSYSTEM-MAP.md](ECOSYSTEM-MAP.md): the diagram and the
endpoint table on one page. Update it together with this file.

## 1. Overview

| Repo | Kind | Prod URL | Role |
| --- | --- | --- | --- |
| `sso` | worker | https://auth.huyab.cfd | Google OAuth, issues the domain-wide `huyab_sso` RS256 JWT, publishes JWKS (`sso/wrangler.jsonc`, `sso/AGENTS.md:5-8`) |
| `mailer` | worker | https://mail.huyab.cfd (log page only) | The only holder of `RESEND_API_KEY`; `POST /send` for other Workers via Service Binding (`mailer/AGENTS.md:5-9`) |
| `ai-english` | web (worker + SPA) | https://en.huyab.cfd | English learning app, AI tutor, streak-reminder cron (`ai-english/AGENTS.md:5-12`) |
| `ai-english-expo` | expo | — (EAS Update) | Mobile client of ai-english, no backend of its own (`ai-english-expo/AGENTS.md:5-7`) |
| `chia-keo` | web (worker + SPA) | https://chiakeo.huyab.cfd | Group expense splitting + payment QR, MCP endpoint (`chia-keo/AGENTS.md:5-9`, `chia-keo/wrangler.toml`) |
| `chia-keo-ios` | ios | — (archived) | Archived native SwiftUI client of chia-keo; replaced by `home` (Tauri, SideStore), whose Chia kèo tabs call chia-keo (`home/app/web/src/tools/chiakeo/client.ts`) |
| `notes` | web (worker + SPA) | https://notes.huyab.cfd | Personal daily journal (`notes/AGENTS.md:5-7`) |
| `notes-ios` | ios | — (sideloaded IPA) | Native client of notes (`notes-ios/Notes/API.swift:149`) |
| `monitor` | web (worker + SPA) | https://alert.huyab.cfd | Odoo `ir.cron` lateness monitor, emails alerts (`monitor/AGENTS.md:5-10`) |
| `monitor-ios` | ios | — (sideloaded IPA) | Native client of monitor (`monitor-ios/Monitor/API.swift:96`) |
| `share` | web (worker + SPA) | https://share.huyab.cfd | Artifact hosting for AI agents, MCP + skill (`share/AGENTS.md:5-8`) |
| `cardstat` | web (Next.js on OpenNext worker) | https://cardstats.huyab.cfd | Card spending stats (`cardstat/wrangler.jsonc`) |
| `hooks` | worker (SSR HTML) | https://hooks.huyab.cfd | Webhook tester / inspector (`hooks/AGENTS.md:5-6`) |
| `games` | web (worker + static) | https://games.huyab.cfd (+ `pikachu.huyab.cfd` 301) | Multiplayer browser games on Durable Objects (`games/AGENTS.md:5-10`, `games/wrangler.toml`) |
| `huyabhome` | web (React Router SSR worker) | https://huyab.cfd, https://case.huyab.cfd | ToolHub; `/projects` showcase pings every app (`huyabhome/AGENTS.md:5-9`) |
| `badminton` | worker | https://badminton.huyab.cfd | Tracker for two badminton groups: fund, sessions, SSO gate (`badminton/wrangler.jsonc`) |
| `digest-vote` | worker | https://digest.huyab.cfd | Vote feedback on the morning digest, KV `VOTES` (`digest-vote/wrangler.jsonc`) |
| `runlater` | worker (no route) | — | GitHub webhook job queue with a pull runner, own D1 `runlater` (`runlater/wrangler.jsonc`) |
| `vm-setup/gate` | worker | dash., router., n8n., pass.huyab.cfd | `pipi-gate`: SSO + email allow-list in front of the Pipi tunnel, n8n/pass failover (`vm-setup/gate/README.md`) |
| `resume` | web (static assets) | https://resume.huyab.cfd, https://cv.huyab.cfd | Static CV (`resume/AGENTS.md:5-8`) |
| `xo-expo` | expo | — (EAS Update) | Standalone tic-tac-toe, no backend (`xo-expo/AGENTS.md:5-8`) |
| `ui-kit` | lib (copy-paste) | https://uikit.huyab.cfd (gallery) | Source of truth for `--ui-*` design tokens + React components, copied into apps; the only source of UI primitives (`ui-kit/AGENTS.md:5-14`) |
| `dev-notes` | docs | — | Markdown notes on shared conventions and library choices (`dev-notes/AGENTS.md:5-8`) |
| `slack-plane-intake` | container (pipi) | https://intake.huyab.cfd | Slack requests from the BA turned into Plane tasks after a confirm on its UI; copies `ui-kit` tokens, notices go to Telegram via Hermes (`skills/plugins/workflow/skills/slack-plane-intake/SKILL.md`) |
| `kit` | lib (pnpm workspace) | github:nguyenhuy158/kit | Shared code via git deps: `@huyab/config`, `@huyab/sso`, `@huyab/e2e`, reusable `check.yml` (this repo) |

Worker names differ from repo names in three places: `chia-keo` → `chiakeo`
(`chia-keo/wrangler.toml:1`), `hooks` → `webhook-tester` (`hooks/wrangler.jsonc`),
and `games` → `pikachu-online`
(`games/wrangler.toml:1`). Service bindings reference the **worker** name.

## 2. Graph

Solid arrows are runtime calls; dashed arrows are copied/planned code or passive
pings.

```mermaid
graph LR
  subgraph Identity_and_mail
    SSO["sso<br/>auth.huyab.cfd"]
    MAILER["mailer<br/>mail.huyab.cfd"]
  end

  subgraph Web_apps
    AIE["ai-english<br/>en.huyab.cfd"]
    CK["chia-keo<br/>chiakeo.huyab.cfd"]
    NOTES["notes<br/>notes.huyab.cfd"]
    MON["monitor<br/>alert.huyab.cfd"]
    SHARE["share<br/>share.huyab.cfd"]
    CARD["cardstat<br/>cardstats.huyab.cfd"]
    HOOKS["hooks<br/>hooks.huyab.cfd"]
    GAMES["games<br/>games.huyab.cfd"]
    TOOLS["huyabhome<br/>huyab.cfd"]
    CV["resume<br/>cv.huyab.cfd"]
  end

  subgraph Clients
    CKI["home<br/>Tauri iOS"]
    NI["notes-ios"]
    MI["monitor-ios"]
    EXPO["ai-english-expo"]
    XO["xo-expo"]
  end

  subgraph Shared_code
    KIT["kit<br/>@huyab/config, sso, e2e"]
    UIKIT["ui-kit<br/>tokens.css + components"]
  end

  D1[("D1 db<br/>6eb9cfce, table prefixes")]

  SSO -- "Set-Cookie huyab_sso Domain=.huyab.cfd" --> AIE & CK & NOTES & MON & SHARE & CARD & HOOKS & GAMES & MAILER
  AIE & CK & NOTES & MON & SHARE & CARD & HOOKS & GAMES & MAILER -- "GET /.well-known/jwks.json" --> SSO

  AIE -- "service binding MAILER" --> MAILER
  CK -- "service binding MAILER" --> MAILER
  MON -- "service binding MAILER" --> MAILER

  CKI -- "HTTPS + huyab_sso cookie/Bearer" --> CK
  NI -- "HTTPS + Cookie huyab_sso" --> NOTES
  MI -- "HTTPS + cookie + Bearer" --> MON
  EXPO -- "HTTPS + auth_token cookie" --> AIE
  CKI & NI & MI -- "WebView login" --> SSO

  TOOLS -. "uptime ping (projects table)" .-> AIE & CK & NOTES & MON & SHARE & CARD & HOOKS & GAMES & CV

  SSO & MAILER & MON & HOOKS & NOTES & SHARE & CARD & TOOLS --- D1

  UIKIT -. "tokens.css copied" .-> AIE & CK & NOTES & MON & SHARE & CARD & TOOLS
  KIT -. "planned git deps" .-> SSO & MAILER & AIE & CK & NOTES & MON & SHARE & CARD & HOOKS & GAMES & TOOLS & CV & UIKIT
```

Edge sources:

| Edge | Evidence |
| --- | --- |
| sso issues `huyab_sso` on `.huyab.cfd` | `sso/wrangler.jsonc` (`COOKIE_DOMAIN`), `sso/src/env.ts:13`, `sso/docs/INTEGRATION.md:33-34` |
| apps fetch JWKS from sso | `ai-english/src/adapters/jose/ssoVerifier.js:5`, `chia-keo/backend/src/sso.ts:26`, `notes/worker/src/sso-verifier.js:20`, `monitor/server/src/index.ts:23`, `share/worker/src/sso-verifier.ts:14`, `cardstat/src/infrastructure/auth/sso-verifier.ts:26`, `hooks/src/adapters/outbound/security/sso-verifier.ts:30`, `games/worker/sso.js:13`, `mailer/src/sso.ts:21` |
| ai-english → mailer | `ai-english/wrangler.jsonc` (`services: MAILER → mailer`), `ai-english/src/adapters/mailer/mailerPort.js:11`, `ai-english/src/worker.js:72` |
| chia-keo → mailer | `chia-keo/wrangler.toml` (`[[services]] MAILER → mailer`), `chia-keo/backend/src/routes/email-summary.ts:64-67` |
| monitor → mailer | `monitor/wrangler.jsonc` (`services: MAILER → mailer`), `monitor/server/src/index.ts:54-60` |
| chia-keo-ios → chia-keo | `chia-keo-ios/ChiaKeo/API.swift:410`, `chia-keo-ios/ChiaKeo/Auth.swift:73-83`, server side `chia-keo/backend/src/sso.ts:62-68` |
| notes-ios → notes | `notes-ios/Notes/API.swift:149`, `notes-ios/Notes/API.swift:193-197` |
| monitor-ios → monitor | `monitor-ios/Monitor/API.swift:96`, `monitor-ios/Monitor/API.swift:133-135` |
| iOS WebView login → sso | `chia-keo-ios/ChiaKeo/LoginView.swift:4`, `notes-ios/Notes/LoginView.swift:4`, `monitor-ios/Monitor/LoginView.swift:4-6` |
| ai-english-expo → ai-english | `ai-english-expo/src/api.js:9`, `ai-english-expo/src/api.js:65`, `ai-english-expo/src/LoginScreen.js:18` |
| huyabhome pings every app | `huyabhome/app/routes/api.projects-status.tsx:1-8`, `huyabhome/app/data/projects.ts:1-7` (URLs live in D1 table `projects`) |
| shared D1 `db` (`6eb9cfce-…`) | `database_id` in `sso/`, `mailer/`, `monitor/`, `hooks/`, `notes/`, `share/`, `cardstat/`, `huyabhome/wrangler.jsonc` |
| ui-kit tokens copied | header comments in `ai-english/src/client/tokens.css:2`, `chia-keo/frontend/src/styles/tokens.css:2-3`, `notes/src/styles/tokens.css:19`, `monitor/client/src/styles/tokens.css:2`, `share/src/styles/tokens.css:2`, `cardstat/src/styles/tokens.css:17`, `huyabhome/app/styles/tokens.css:2-3` |
| kit planned / adopted | see section 5 for which file each package replaces; per-app status in [ADOPTION.md](ADOPTION.md), generated by `scripts/adoption.mjs` |

## 3. Per-repo

Cloudflare account resources referenced below:

- **D1 `db`** (`6eb9cfce-f6f3-4476-8e46-7c8e954d93c1`): shared; every app prefixes its tables (`sso_`, `mailer_`, `monitor_`, `webhook_tester_`, `notes_`, `share_`, `cardstat_`). Sources: `sso/schema.sql:4`, `mailer/schema.sql:1`, `monitor/schema.sql:4`, `hooks/schema.sql:6`, `notes/schema.sql:3`, `share/schema.sql:4`, `cardstat/migrations/0001_init.sql:1`. Tables owned by a scheduled job on a VM (systemd timer or cron, not a Worker) are prefixed `cronjob_<job>_`, with the job name in snake_case, e.g. `cronjob_fnfl_release_watch_tags` (`homelab/infra-vm-setup` `setup.d/85-jobs.sh`). Exception: `cardstat/migrations/0002_auth.sql:3-52` created unprefixed `user`/`session`/`account`/`verification` tables in the shared DB.
- **D1 `stitch-db`** (ai-english only), **D1 `runlater`** (runlater only). chia-keo moved from its own `chiakeo-db` to the shared `db` (`chiakeo_` prefix, `chia-keo/wrangler.toml`). zalo (`zalo_`, `zalo/worker/wrangler.jsonc`), caro (`caro_`), auto-rename, shopee-tracker and the infra-hosts gate (`LUMI_DB`) also write to `db`.
- **Turso `pr-review-tasks`** (Singapore): the PR dashboard's Tasks store, used when `TASKS_TURSO_URL` is set (`infra-selfhost/apps/pr-review-web/server/src/tasks-store.ts`, README "Store"). The only Turso database so far. See [Databases: D1 vs Turso](#6-databases-d1-vs-turso).
- **Migration history:** each app on `db` keeps its own `migrations_table` (`sso_migrations`, `mailer_migrations`, `monitor_migrations`, `webhook_tester_migrations`, `notes_migrations`, `share_migrations`, `cardstat_migrations`, `mytools_migrations`) and a `migrations/0000_baseline.sql` taken from production on 2026-10-18. The shared `d1_migrations` is legacy: it still holds cardstat's rows and three drizzle rows of an app that is not in `personal-projects/`.
- **Legacy names kept on purpose:** cardstat's unprefixed `user` (its tables reference it, `cardstat/migrations/0005_drop_better_auth.sql`), huyabhome' unprefixed `projects`. Tables no repo here owns: `caro_*`, `shoperr_*` (shopee-tracker), `hono_auth_*`.

### sso
- **Depends on:** Google OAuth (`sso/src/google.ts`); D1 `db` table `sso_users` (`sso/schema.sql:4`).
- **Depended on by:** every web app in section 2 and the three iOS apps (cookie + JWKS).
- **Auth:** is the issuer. Secrets `JWT_PRIVATE_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (`sso/AGENTS.md:43-44`). Redirect allow-list `ALLOWED_REDIRECT_SUFFIX=.huyab.cfd`, TTL 86400 s (`sso/wrangler.jsonc`).
- **Data:** D1 `db` (`sso_` prefix).
- **Deploy:** `pnpm run deploy` (`sso/AGENTS.md:41`, `sso/README.md:35`); custom domain `auth.huyab.cfd`.
- **Ships for consumers:** `sso/docs/INTEGRATION.md` and `sso/README.md`, which point relying apps at `@huyab/sso` (`sso/docs/INTEGRATION.md:83-96`, `sso/README.md:59-73`). The old copy-paste `sso/scaffold/cloudflare-worker/` was deleted on `chore/standardize`.
- **kit:** `@huyab/config`, `@huyab/e2e` (`sso/package.json`), reusable `check.yml` (`sso/.github/workflows/ci.yml:17`). It does **not** use `@huyab/sso`: it signs and verifies its own tokens with the local key, with no JWKS fetch (`sso/AGENTS.md:15`).

### mailer
- **Depends on:** Resend API (`mailer/src/index.ts:246`); sso for the log page (`mailer/src/index.ts:203-214`, `mailer/src/sso.ts`).
- **Depended on by:** ai-english, chia-keo, monitor (service bindings, see section 2).
- **Auth:** `/send` = service binding + `Authorization: Bearer INTERNAL_API_KEY` (`mailer/src/index.ts:230-233`); `GET /` = `huyab_sso` with `email == ADMIN_EMAIL` (`mailer/wrangler.jsonc`, `mailer/src/index.ts:212`).
- **Data:** D1 `db`, table `mailer_sent_emails` (`mailer/schema.sql:1`).
- **Deploy:** Cloudflare Workers Builds on push to `main` (`mailer/AGENTS.md:47-48`).
- Note: the comment at `mailer/src/index.ts:226` says the Worker "has no route"; `mailer/wrangler.jsonc` does route `mail.huyab.cfd` (log page only). `/send` is still protected by the bearer.

### ai-english
- **Depends on:** sso (`ai-english/wrangler.jsonc` `SSO_ISSUER`/`SSO_AUDIENCE`, `ai-english/src/adapters/jose/ssoVerifier.js:5`); mailer via `MAILER` binding + secret `MAILER_KEY` (`ai-english/src/worker.js:72`); Workers AI `AI` (model in `MOCHI_MODEL`); cron `30 13 * * *` for streak reminders (`ai-english/wrangler.jsonc`, `ai-english/src/domain/usecases/sendStreakReminders.js`).
- **Depended on by:** ai-english-expo (`ai-english-expo/src/api.js:9`).
- **Auth:** `huyab_sso` is exchanged for a local `auth_token` cookie on `/api/auth/me` (`ai-english/src/adapters/http/router.js:392-398`); login goes `/api/auth/google` → sso (`router.js:383-386`); logout clears both via sso `/logout` (`router.js:415-425`).
- **Data:** D1 `stitch-db` (migrations `data/migrations`), R2 `ai-english-vocab` (`ai-english/wrangler.jsonc`).
- **Deploy:** Workers Builds on push to `main` (`ai-english/AGENTS.md:84`). Custom domain `en.huyab.cfd` is not declared in `wrangler.jsonc` [INFERENCE: attached in the dashboard], URL from `ai-english/AGENTS.md:5`.

### ai-english-expo
- **Depends on:** ai-english API `https://en.huyab.cfd` (`ai-english-expo/src/api.js:9`), login via WebView at `/api/auth/google` (`ai-english-expo/src/api.js:65`, `ai-english-expo/src/LoginScreen.js:18`).
- **Depended on by:** none.
- **Auth:** `auth_token` cookie shared from WebView into native cookie store (`ai-english-expo/AGENTS.md:9-13`).
- **Data:** none.
- **Deploy:** EAS Update (`ai-english-expo/app.json:32-33`).

### chia-keo
- **Depends on:** sso (`chia-keo/backend/src/sso.ts`, browser links in `chia-keo/frontend/src/adapters/browser/sso.ts:4-24`); mailer via `MAILER` + `MAILER_KEY` (`chia-keo/wrangler.toml`, `chia-keo/backend/src/env.ts:14`).
- **Depended on by:** home (`home/app/web/src/tools/chiakeo/client.ts`; the archived chia-keo-ios used `chia-keo-ios/ChiaKeo/API.swift:410`); Claude MCP clients via `/api/mcp` (`chia-keo/backend/src/mcp/http.ts`, `chia-keo/frontend/src/components/McpTokenPanel.tsx:118`).
- **Auth:** better-auth session first, then `huyab_sso` cookie or `Authorization: Bearer <sso jwt>` (`chia-keo/backend/src/lib/require-user.ts:42-54`, `chia-keo/backend/src/sso.ts:62-68`); MCP uses its own bearer tokens.
- **Data:** D1 `db` (`chiakeo_` prefix) via Drizzle (`chia-keo/wrangler.toml`).
- **Deploy:** Workers Builds on push to `main` (`chia-keo/AGENTS.md:271`).

### chia-keo-ios (archived) / notes-ios / monitor-ios
Same SwiftUI template, zero dependencies, same `Auth.swift` / `API.swift` / `LoginView.swift` / `make-ipa.sh` layout (`chia-keo-ios/AGENTS.md:10-13`).
- **Depends on:** sso WebView login, then the app API:
  - chia-keo-ios → `https://chiakeo.huyab.cfd`; installs `huyab_sso` in the cookie jar (`chia-keo-ios/ChiaKeo/Auth.swift:73-83`).
  - notes-ios → `https://notes.huyab.cfd`; sends `Cookie: huyab_sso=<token>` explicitly, cookie jar off (`notes-ios/Notes/API.swift:190-197`).
  - monitor-ios → `https://alert.huyab.cfd`; cookie jar + `Authorization: Bearer` (`monitor-ios/Monitor/API.swift:130-136`); server reads only the cookie (`monitor/server/src/index.ts:28-30`).
- **Depended on by:** none.
- **Data:** token in Keychain (`chia-keo-ios/ChiaKeo/Auth.swift:60-62`).
- **Deploy:** unsigned IPA via `make-ipa.sh`, signed with Sideloadly (`chia-keo-ios/AGENTS.md:54`, `notes-ios/AGENTS.md:51`, `monitor-ios/AGENTS.md:49`); CI `test.yml` on `macos-15`.

### notes
- **Depends on:** sso (`notes/wrangler.jsonc` `SSO_ISSUER`, `notes/worker/src/sso-verifier.js` = copy of the former `sso/scaffold`); Workers AI `AI`; R2 `notes-media` (`notes/wrangler.jsonc`).
- **Depended on by:** notes-ios.
- **Auth:** `huyab_sso` cookie only (`notes/worker/src/index.ts:181`, `notes-ios/Notes/API.swift:193-194`).
- **Data:** D1 `db` (`notes_` prefix), R2 `notes-media`.
- **Deploy:** Workers Builds on push to `main` (`notes/AGENTS.md:283`).

### monitor
- **Depends on:** sso (`monitor/wrangler.jsonc`, `monitor/server/src/index.ts:19-41`, uses `jose`); mailer via `MAILER` (`monitor/server/src/index.ts:54-60`); external Odoo instances over JSON-RPC (`monitor/server/src/odoo.ts:2`); cron `*/1 * * * *` (`monitor/wrangler.jsonc`).
- **Depended on by:** monitor-ios.
- **Auth:** `huyab_sso` cookie, `requireUser` sets `c.get("email")` (`monitor/server/src/index.ts:44-49`).
- **Data:** D1 `db` (`monitor_` prefix, `monitor/schema.sql`).
- **Deploy:** Cloudflare Git Integration on push; never `wrangler deploy` locally (`monitor/AGENTS.md:51-52`).

### share
- **Depends on:** sso (`share/wrangler.jsonc`, `share/worker/src/sso-verifier.ts`).
- **Depended on by:** AI agents via `share/mcp/index.mjs`, `share/scripts/share.sh`, `share/skills/share-artifact/SKILL.md` (all target `https://share.huyab.cfd`).
- **Auth:** `huyab_sso` cookie, or `Authorization: Bearer <master password>` + `X-Email` (`share/worker/src/index.ts:126-134`, `:341-350`).
- **Data:** D1 `db` (`share_` prefix, `share/schema.sql`).
- **Deploy:** `pnpm deploy` (build + `wrangler deploy`) (`share/AGENTS.md:36`); zone route `share.huyab.cfd/*`, not a custom domain (`share/wrangler.jsonc`).

### cardstat
- **Depends on:** sso (`cardstat/wrangler.jsonc` `SSO_ISSUER`, `cardstat/src/infrastructure/auth/sso-verifier.ts`).
- **Depended on by:** none (CLI helper `cardstat/scripts/cli-auth.mjs` reuses a copied cookie).
- **Auth:** `huyab_sso` cookie (`cardstat/src/infrastructure/auth/require-user.ts:22-34`).
- **Data:** D1 `db` (`cardstat_` prefix + unprefixed auth tables, see above).
- **Deploy:** Workers Builds on push to `main`; CI never deploys (`cardstat/AGENTS.md:74-75`, `cardstat/.github/workflows/ci.yml:8-17`).

### hooks
- **Depends on:** sso (`hooks/src/config/env.ts:36`, `hooks/src/adapters/outbound/security/sso-verifier.ts`); Durable Object `EndpointHub` (`hooks/wrangler.jsonc`).
- **Depended on by:** any external system posting to `https://hooks.huyab.cfd/hook/…` (`hooks/README.md:6`).
- **Auth:** local `access_token` cookie or `huyab_sso`, first-seen SSO users provisioned (`hooks/src/adapters/inbound/http/middleware.ts:19-40`).
- **Data:** D1 `db` (`webhook_tester_` prefix), DO `EndpointHub`.
- **Deploy:** Workers Builds on push to `main` (`hooks/AGENTS.md:62-63`).

### games
- **Depends on:** sso, optional sign-in for history (`games/worker/sso.js:1-13`, `games/public/me.js:9`, `:43`); Durable Objects `Room`, `Top`, `MinerRoom`, `MineRoom`, `DiceRoom`, `CaroRoom`, `ShipRoom`, `NokiaRoom` (`games/wrangler.toml`).
- **Depended on by:** none.
- **Auth:** `huyab_sso` cookie (optional).
- **Data:** DO SQLite only (no D1: "goi free da het quota D1", `games/wrangler.toml`).
- **Deploy:** Workers Builds (`games/AGENTS.md:74`); CI waits for `/api/version` then smokes prod (`games/.github/workflows/ci.yml:71-95`).

### huyabhome
- **Depends on:** D1 `db` (`projects` table) (`huyabhome/app/data/projects.ts:1-7`); KV `KV_GAMES`, `NOTES`; DOs `LotoGameRoom`, `OnlineCounter` (`huyabhome/wrangler.jsonc`); external Odoo JSON-RPC (`huyabhome/app/utils/odoo.ts:49`).
- **Depended on by:** none. It pings every app listed in `projects` (`huyabhome/app/routes/api.projects-status.tsx`).
- **Auth:** none (no SSO usage found in `huyabhome/app` or `huyabhome/workers`).
- **kit:** `@huyab/config`, `@huyab/e2e` (`huyabhome/package.json`), reusable `check.yml` plus its own unit-test job for D1 secrets (`huyabhome/.github/workflows/ci.yml:17`).
- **Data:** D1 `db`, two KV namespaces, DO SQLite.
- **Deploy:** Workers Builds on push to `main` (`huyabhome/AGENTS.md:121`).

### resume
- **Depends on:** nothing (static `public/index.html`, Tailwind CDN) (`resume/AGENTS.md:5-8`).
- **Deploy:** Workers Builds on push to `main` (`resume/AGENTS.md:41-42`).

### xo-expo
- **Depends on:** nothing (no backend, `xo-expo/AGENTS.md:5-8`). **Deploy:** EAS Update (`xo-expo/app.json:36-37`).

### ui-kit
- **Depends on:** nothing at runtime. **Depended on by:** copies in ai-english, chia-keo, notes, monitor, share, cardstat, huyabhome (section 2). **Deploy:** gallery only, Worker `ui-kit` at https://uikit.huyab.cfd (`ui-kit/wrangler.jsonc`).

### dev-notes
- Docs only (`dev-notes/AGENTS.md:5-8`). Conventions in `dev-notes/conventions.md`.

### kit
- **Depends on:** nothing. **Depended on by:** the app repos listed in [ADOPTION.md](ADOPTION.md), with the tag each one pins. **Deploy:** git tags (`v0.1.0`), consumed as `pnpm add "github:nguyenhuy158/kit#v0.1.0&path:packages/<name>"`.

## 4. Shared contracts

### 4.1 `huyab_sso` cookie / JWT

| Item | Value | Source |
| --- | --- | --- |
| Issuer | `https://auth.huyab.cfd` | `sso/wrangler.jsonc` (`ISSUER`) |
| Cookie | `huyab_sso`, `Domain=.huyab.cfd`, HttpOnly, Secure, SameSite=Lax | `sso/src/env.ts:13`, `sso/AGENTS.md:64`, `sso/wrangler.jsonc` (`COOKIE_DOMAIN`) |
| Algorithm | RS256; private key only in sso | `sso/src/jwt.ts:5`, `sso/AGENTS.md:65` |
| JWKS | `https://auth.huyab.cfd/.well-known/jwks.json` | `sso/src/index.ts:92`, `sso/docs/INTEGRATION.md:42` |
| Claims | `iss`, `sub` (stable numeric string, key users on it), `aud` = `huyab.cfd`, `email`, `name`, `picture`, `iat`, `exp` | `sso/docs/INTEGRATION.md:53-67` |
| Lifetime | 24 h (`SESSION_TTL_SECONDS=86400`) | `sso/wrangler.jsonc` |
| Login | `GET /login?redirect_uri=<https URL under .huyab.cfd>` | `sso/docs/INTEGRATION.md:40`, `:45-46` |
| Logout | `GET /logout?redirect_uri=…` (only the issuer can clear the cookie) | `sso/docs/INTEGRATION.md:41`, `:209-219` |
| Session JSON | `GET /me` (server-side only, no CORS) | `sso/docs/INTEGRATION.md:43`, `:193-207` |
| Required checks | RS256 signature vs JWKS, `iss`, `exp`; cache the key | `sso/docs/INTEGRATION.md:71-79` |
| Optional checks | `aud == "huyab.cfd"` (enforced by mailer and ai-english only) | `mailer/src/sso.ts:5`, `:72`, `ai-english/wrangler.jsonc` (`SSO_AUDIENCE`) |
| Non-browser transport | `Authorization: Bearer <same JWT>` (chia-keo only today) | `chia-keo/backend/src/sso.ts:62-68` |

Changing claims, cookie attributes or JWKS shape is breaking for every app
(`sso/AGENTS.md:99-102`). `@huyab/sso` implements this contract. Core, without Hono:
`import { verifySsoToken, getClaimsFromRequest, readSsoToken, ssoUrl, SSO_COOKIE, DEFAULT_SSO_ISSUER } from "@huyab/sso"`
(reads the cookie, then `Bearer`). Hono middleware lives on a subpath so non-Hono apps
(cardstat/Next.js) don't pull in Hono: `import { requireUser, type SsoVariables } from "@huyab/sso/hono"`.
`requireUser` reads the issuer from the `SSO_ISSUER` binding (fallback `https://auth.huyab.cfd`),
sets `c.get("user")` to the `SsoClaims`, and returns `401 {"error":"unauthorized"}` otherwise.

### 4.2 mailer `POST /send`

Called only through a Cloudflare Service Binding, never over the public internet.

```jsonc
// wrangler (caller)
"services": [{ "binding": "MAILER", "service": "mailer" }]
// secret on caller: MAILER_KEY == mailer's INTERNAL_API_KEY
```

```http
POST https://mailer/send            (host is ignored by service bindings)
Authorization: Bearer <MAILER_KEY>
Content-Type: application/json

{ "to": "a@x.com" | ["a@x.com"], "subject": "…", "html": "…" | "text": "…",
  "from"?: "…" (default DEFAULT_FROM=noreply@huyab.cfd), "replyTo"?: "…" }
```

| Response | Meaning |
| --- | --- |
| `200 { "id": "<resend id>" }` | sent, logged in `mailer_sent_emails` |
| `401 { "error": "unauthorized" }` | missing/wrong bearer |
| `400 { "error": "invalid_json" }` / `{ "error": "expected { to, subject, html\|text }" }` | bad body |
| `502 { "error": "send_failed", "detail": … }` | Resend rejected; logged as `failed` |

Sources: `mailer/src/index.ts:180-195` (body type and validator), `mailer/src/index.ts:230-280`
(handler), `mailer/wrangler.jsonc` (`DEFAULT_FROM`), `chia-keo/wrangler.toml` (binding +
`MAILER_KEY` note). Reference callers: `ai-english/src/adapters/mailer/mailerPort.js`,
`monitor/server/src/index.ts:54-60`, `chia-keo/backend/src/routes/email-summary.ts:64`.

### 4.3 Design tokens and UI components

- **Every app with a UI must use `ui-kit`** for tokens and UI primitives (Button, Modal,
  Menu, DatePicker, ...). Copy the file you need and own the copy.
- If an app needs a primitive that `ui-kit` lacks, add it to `ui-kit` first (generic API,
  Gallery demo), then copy it. Do not hand-roll or fork a primitive inside an app
  (`ui-kit/AGENTS.md`, Agent-Specific Instructions).
- See the live gallery: https://uikit.huyab.cfd.
- **No native dialogs.** Do not use `alert()`, `confirm()` or `prompt()`. Use ui-kit
  `useConfirm()` / `usePrompt()` (inside `ConfirmProvider`) and Toast. The shared
  Biome config rejects the bare globals (`AGENTS-SKELETON.md`, No native dialogs rule).

- Source of truth: `ui-kit/src/styles/tokens.css` (`ui-kit/AGENTS.md:12`).
- Fixed names: `--ui-bg`, `--ui-surface`, `--ui-surface-muted`, `--ui-fg`, `--ui-fg-muted`,
  `--ui-border`, `--ui-ring`, `--ui-primary`, `--ui-primary-hover`, `--ui-primary-fg`,
  `--ui-primary-soft`, `--ui-success(-soft)`, `--ui-warning(-soft)`, `--ui-danger(-soft)`,
  `--ui-radius`, exposed to Tailwind v4 through `@theme inline`
  (`ui-kit/src/styles/tokens.css:7-10`, `:89`).
- Dark mode: class `.dark` on `<html>` (`ui-kit/src/styles/tokens.css:17-18`, `:58`).
- Rule: apps change **values** in `:root` / `.dark` only, never names; components use
  semantic classes (`bg-primary`, `text-fg-muted`, `rounded-ui`) (`ui-kit/README.md:59-72`,
  `chia-keo/AGENTS.md:136-140`).
- Copies: verbatim in ai-english (`ai-english/AGENTS.md:123`), monitor (`monitor/AGENTS.md:19`),
  share (`share/AGENTS.md:14`); re-valued in chia-keo, notes, cardstat, huyabhome (header
  comments cited in section 2). notes also generates `--ui-primary` at runtime
  (`notes/src/accentColor.ts:40-46`).

Tokens stay copy-paste for now (ui-kit is intentionally not a package,
`ui-kit/README.md:4`); they are not part of kit `v0.1.0`.

### 4.4 E2E: production is read-only

- Every deployed repo has `pnpm e2e` (local `wrangler dev`) and `pnpm e2e:prod`; the prod
  suite is GET-only, logged out, never writes (`sso/AGENTS.md:81-84`, `mailer/AGENTS.md:69-70`,
  `hooks/AGENTS.md:96-98`, `chia-keo/AGENTS.md:175`, `notes/AGENTS.md:58`,
  `share/AGENTS.md:56`, `monitor/AGENTS.md:84-85`, `huyabhome/AGENTS.md:103-106`,
  `cardstat/AGENTS.md:105`, `resume/AGENTS.md:58-59`, `games/AGENTS.md:107`).
- Write suites hard-fail on an `https://` base URL: `mailer/e2e/dev-smoke.mjs:6`,
  `hooks/e2e/dev-smoke.mjs:6`. `@huyab/e2e` exports this as `assertLocalOnly(baseUrl)`.
- Local logged-in suites mint their own tokens / fake JWKS instead of touching the real
  sso (`sso/AGENTS.md:76-80`, `notes/e2e/sso-mock.mjs`, `share/e2e/sso-mock.mjs`,
  `cardstat/.github/workflows/ci.yml:112`).

### 4.5 One screen, no scrolling

- Every screen fits one viewport, on phones and on desktop. Neither the page nor any pane
  inside it scrolls. A list that can grow is split into pages, not scrolled.
- Build it with ui-kit `Screen` (frame: fixed header and footer, middle clipped) and
  `PagedList` (rows per page computed from the free height; fixed `rowHeight`).
- Exceptions: reading-only pages (help, legal) and the inside of a Sheet or Modal that holds
  a form. Pass them as `ignore` selectors.
- Check it in e2e with `assertFitsViewport(page)` from `@huyab/e2e` (phone, small phone,
  desktop). Run it once per tab or screen, after the data has loaded.
- Limit: `overflow: hidden` clipping is not reported, so a page that hides content still
  passes. Use `PagedList`, and look at screenshots.

### 4.6 Reads go through a cache, not straight to the database

A page view, poll or MCP call must not cost one database query. Every server
that reads D1, Turso or another per-request-billed store wraps those reads in
`@huyab/cache` `readThrough(load, { ttlMs })`: one load per TTL however many
readers, concurrent first reads share one query, a stale value is served at once
while it refreshes, and the old value is kept when a refresh fails. Call
`invalidate()` after every write so the next read sees it. Clients follow the
`ui-kit` fetch rule (`useCachedFetch`): no polling faster than the server's TTL.

Reach for Redis / Upstash only when several instances must share one cache or
one invalidation; a single container or Worker isolate does not need it.
review.huyab.cfd hit the D1 free-plan daily limits on 19/11/2026 before this
rule existed.

### 4.6 Analytics: PostHog

- Personal apps call `initAnalytics()` from `@huyab/analytics` once, in the entry file.
  It reads the project key from `https://ph.huyab.cfd/key` and sends events through
  `ph.huyab.cfd`, so ad blockers that block `posthog.com` do not drop them.
- The key lives in one place: the `POSTHOG_KEY` secret of the `ph` Worker, copied from
  the bws key `POSTHOG_PERSONAL_KEY`. Apps have no PostHog build variable. Do not use
  `POSTHOG_KEY` from the `pipi` project or the `TECHCOOP_*` keys.
- The Worker (`handleAnalyticsRequest` from `@huyab/analytics/worker`) gives the key only
  to `https://` pages on `huyab.cfd` and its subdomains. Dev, tests and CI get `403`,
  so they send nothing. Neither do Tauri, Expo or other native shells: their origin is
  not `huyab.cfd`.
- No scripts from PostHog's own hosts: ad blockers drop them by file name even through
  the proxy.
  The session recorder is bundled; replay masks form inputs.
- Apps on the package keep `posthog-js` at the package's peer range (`^1.457.10`; the `ph`
  Worker bundles 1.457.11 into `a.js`). chia-keo was left on 1.450.1 while the
  rest moved on; a pnpm peer warning now flags that. `a.js` pages always get the `ph` version.
- Check after wiring an app: open it, move the mouse and click, then in DevTools
  Network filter `ph.huyab.cfd`: `/key`, `/array/<key>/config`, `/e/` and `/s/`
  must all return 200. Replay sends `/s/` only after the first interaction, so a page
  left untouched shows no `/s/`; PostHog then marks its events "Replay was not active".
- Signed-in apps call `identifyUser({ id, name, email })` once the session is known and
  `resetUser()` on sign-out, so events and replays show who the person is.
- Pages without a bundler (static HTML, server-rendered HTML) add one tag instead of the
  package: `<script type="module" src="https://ph.huyab.cfd/a.js"></script>`. The `ph`
  Worker builds `a.js` from `@huyab/analytics` (posthog-js and the recorder load as
  chunks from `ph.huyab.cfd/c/`) and exposes `window.huyabAnalytics.identifyUser` and
  `resetUser`. Load the tag before calling them. No SRI hash: `a.js` changes on each
  `ph` deploy.
- An app with a Content-Security-Policy adds `https://ph.huyab.cfd` to `script-src`
  (`a.js` and its chunks) and `connect-src` (key and events), and
  `worker-src 'self' blob:` (the replay encoder worker). Without them the browser
  blocks the script and events, or stops canvas capture in replays.
- Users: package (`initAnalytics`) in chia-keo, ai-english, notes, monitor, share,
  huyabhome; `a.js` tag in games, resume, hooks (webhook-tester), arch, badminton,
  ui-kit, sso.

## 5. kit packages: what they replace

| Package | Replaces (copies today) |
| --- | --- |
| `@huyab/sso` | the former `sso/scaffold/cloudflare-worker/sso-verifier.js` + `session.js` (deleted on sso `chore/standardize`) and its copies: `notes/worker/src/sso-verifier.js`, `share/worker/src/sso-verifier.ts`, `cardstat/src/infrastructure/auth/sso-verifier.ts`, `hooks/src/adapters/outbound/security/sso-verifier.ts`, `mailer/src/sso.ts`, `chia-keo/backend/src/sso.ts`, `games/worker/sso.js`; `jose`-based variants in `monitor/server/src/index.ts:19-41`, `ai-english/src/adapters/jose/ssoVerifier.js` |
| `@huyab/e2e` | `e2e/chromium.mjs` (ai-english, cardstat, chia-keo, monitor, notes, games, share, ui-kit; already removed from huyabhome and sso), `e2e/harness.mjs` (hooks, mailer, resume), server start/stop in each `e2e/run.mjs` |
| `@huyab/config` | per-repo `biome.json` (ai-english, ai-english-expo, chia-keo, hooks, mailer, monitor, huyabhome, notes, games, share, sso, ui-kit, xo-expo) and `tsconfig.json` strict settings |
| `kit/.github/workflows/check.yml` | per-repo `.github/workflows/ci.yml` lint/check/build/e2e jobs |

## 6. Databases: D1 vs Turso

Two SQLite services, both free plans. D1 limits reset **every day** (00:00 UTC); Turso limits are
**per month** (reset on the 1st), so a burst early in the month can block writes until the reset.

| Per day | D1 free (whole account) | Turso free (÷30) |
| --- | --- | --- |
| Rows written | 100k | ~333k (10M / month) |
| Rows read | 5M | ~16.7M (500M / month) |
| Storage | 5 GB total | 5 GB total |
| Over the limit | every write in the account fails until 00:00 UTC | writes blocked until the 1st |

D1 quotas are per **account**, not per database: one noisy app on any D1 database stops writes
everywhere, including `sso_users` on Google sign-in. That happened on 2026-11-19 when
`zalo_messages` upserts reached ~249k rows/day (`wrangler d1 insights db --sort-by writes`).

Where a new table goes:

- **D1 `db`** (default): small apps and anything on the sign-in path. Prefix tables, own
  `migrations_table`, keep writes well under ~10k rows/day.
- **Turso, one database per app**: write-heavy or bulk sync data (message mirrors, logs, task
  stores), so its quota cannot take down sign-in. Today: `pr-review-tasks`.
- Before shipping an app that writes on a schedule, estimate rows/day and check
  `wrangler d1 insights db --sort-by writes --timePeriod 1d` after the first day.

## 7. How to add a new app

1. **Name & domain.** Pick `<app>.huyab.cfd`. In `wrangler.jsonc` set `"workers_dev": false`
   and `"routes": [{ "pattern": "<app>.huyab.cfd", "custom_domain": true }]`
   (pattern: `notes/wrangler.jsonc`).
2. **Scaffold tooling from kit.** `pnpm add -D "github:nguyenhuy158/kit#v0.1.0&path:packages/config"`;
   `biome.json` → `{ "extends": ["@huyab/config/biome.json"] }`; `tsconfig.json` extends
   `@huyab/config/tsconfig.base.json`. `.nvmrc` = `22`, pin `packageManager` pnpm.
3. **Auth.** Add `"vars": { "SSO_ISSUER": "https://auth.huyab.cfd" }`; install `@huyab/sso`
   and guard Hono routes with `requireUser` from `@huyab/sso/hono` (non-Hono: call
   `getClaimsFromRequest` from `@huyab/sso`). Key users on `sub`, not email
   (`sso/docs/INTEGRATION.md:221-235`). Keep webhooks/health public. Logout must redirect
   to `${SSO_ISSUER}/logout?redirect_uri=…`. No change in `sso` is needed: any https host
   under `.huyab.cfd` is an allowed redirect.
4. **Data.** `<app>` below is the app's table prefix (snake_case worker name).
   - **D1:** the shared `db` with every table prefixed `<app>_`, create-only (never `DROP`
     another app's table) (`mailer/AGENTS.md:29-30`). In `wrangler.jsonc` set
     `"migrations_dir": "migrations"` and `"migrations_table": "<app>_migrations"`: the default
     `d1_migrations` is keyed by file name, so another app's `0001_init.sql` would count as
     applied. Change the schema only with `wrangler d1 migrations apply <binding> --remote`
     (Workers Builds never runs it), never with a hand-run `schema.sql`.
   - **Own D1 (`<app>-db`)** when the app may outgrow ~200 MB, writes heavily, or holds
     sensitive data: D1 has no per-table permissions, so every Worker bound to `db` can
     read `sso_users`. More than free D1 allows → DO SQLite like `games`.
   - **R2 / KV:** one bucket (`<app>` or `<app>-<purpose>`) and one KV namespace per app.
     R2 tokens can be scoped to a bucket, not to a prefix. Sync jobs use
     `rclone sync --checksum --fast-list`; comparing modtimes costs one HEAD per file.
   - **Free plan limits:** D1 500 MB per database, 5 GB per account; R2 10 GB, 1M Class A,
     10M Class B operations per month; Workers 100k requests per day.
5. **Email.** Never hold `RESEND_API_KEY`. Add `"services": [{ "binding": "MAILER", "service": "mailer" }]`,
   `wrangler secret put MAILER_KEY` (= mailer's `INTERNAL_API_KEY`), call `POST /send` per 4.2.
6. **UI.** Copy `ui-kit/src/styles/tokens.css` + needed components; change token values,
   never names (4.3).
7. **E2E.** Add `e2e/run.mjs` using `@huyab/e2e` (`run`, `startServer`, `freePort`, `findChromium`,
   `startSsoMock`, harness `BASE`/`test`/`assert`/`request`/`expectStatus`/`finish`);
   `readonly-smoke.mjs` GET-only for `pnpm e2e:prod`; any writing suite calls
   `assertLocalOnly(baseUrl)` first (4.4). UI screens call `assertFitsViewport(page)` (4.5).
8. **CI.** `.github/workflows/ci.yml` calls
   `nguyenhuy158/kit/.github/workflows/check.yml@v0.1.0` with `run-test` / `run-build` /
   `run-e2e`. Deploy stays in Cloudflare Workers Builds (connect the repo in the dashboard);
   CI never runs `wrangler deploy` (`cardstat/.github/workflows/ci.yml:8-17`).
9. **Native client (optional).** iOS: copy the `*-ios` template (`Auth.swift`, `API.swift`,
   `LoginView.swift`, `make-ipa.sh`) and set `ApiClient.origin` + `appHost`. Expo: copy
   `ai-english-expo/src/api.js` + `LoginScreen.js` pattern.
10. **Register.** Insert a row in the shared D1 `projects` table so huyabhome lists and pings it
    (`huyabhome/app/data/projects.ts:1-7`), add `AGENTS.md`, and add the app to this file
    (overview row, graph node, per-repo section).
