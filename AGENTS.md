# Repository Guidelines

## Project Structure & Module Organization

kit: the code shared by the `*.huyab.cfd` apps, as one pnpm workspace.
Consumers install each package as a git dependency pinned to a tag
(`pnpm add "github:nguyenhuy158/kit#vX.Y.Z&path:packages/<name>"`), so there is
no registry and no build step: packages ship their source.

```text
packages/
  config/                  # @huyab/config
    biome.json             #   Shared Biome config (consumers: "extends": ["@huyab/config/biome.json"])
    tsconfig.base.json     #   Strict ES2022 / Bundler base (consumers: "extends": "@huyab/config/tsconfig.base.json")
  sso/                     # @huyab/sso — TypeScript source, Web Crypto only
    src/index.ts           #   verifySsoToken, readSsoToken, getClaimsFromRequest, ssoUrl
    src/hono.ts            #   @huyab/sso/hono: requireUser() middleware (hono = optional peer)
    src/sso.test.ts        #   RS256 key generated per run, JWKS served by a stubbed fetch
  cache/                   # @huyab/cache — readThrough(): in-process SWR cache, single-flight, invalidate()
    src/index.ts
    src/cache.test.ts
  analytics/               # @huyab/analytics
    src/index.ts           #   initAnalytics(): key from ph.huyab.cfd, posthog-js = optional peer
    src/worker.ts          #   @huyab/analytics/worker: handleAnalyticsRequest() for the ph Worker
    src/analytics.test.ts  #   Key fetch, origin check, proxy hosts; fetch stubbed
  e2e/                     # @huyab/e2e — plain ESM JavaScript for Node scripts
    src/server.js          #   startServer (process-group lifecycle), run, freePort
    src/chromium.js        #   findChromium
    src/harness.js         #   BASE, test/assert/request/expectStatus/finish, assertLocalOnly
    src/sso-mock.js        #   startSsoMock: fake issuer + JWKS + token minting
    src/viewport.js        #   assertFitsViewport: one screen, no scrolling (see ECOSYSTEM 4.5)
.github/workflows/
  check.yml                # Reusable workflow (workflow_call) used by every app repo
  ci.yml                   # This repo's CI, calling check.yml
docs/ECOSYSTEM.md          # Map of all personal repos and how they relate
docs/AGENTS-SKELETON.md     # Section order every repo's AGENTS.md follows
docs/UI-UX-CHECKLIST.md     # UI/UX and front-end checklist for pages (UI UX Pro Max, Front-End Checklist)
```

Rule for adding code: extract only what already exists in at least two repos,
copying the best existing implementation. No speculative abstractions.

## Ecosystem

See the [huyab.cfd ecosystem map](docs/ECOSYSTEM.md) for how all personal repos connect.

- Packages: `@huyab/config`, `@huyab/sso`, `@huyab/e2e`, `@huyab/analytics`, reusable CI `check.yml`.
- Talks to: nothing at runtime. Every `*.huyab.cfd` app repo installs these as git
  dependencies pinned to a tag (consumers per package: `docs/ECOSYSTEM.md`).
- UI components are not here: they live in `ui-kit` (https://uikit.huyab.cfd).

## Build, Test, and Development Commands

- `pnpm install`: install workspace dependencies.
- `pnpm check`: `biome check .` then `tsc` (TS and JSDoc-typed JS, `checkJs`).
- `pnpm test`: Vitest, colocated `*.test.ts` / `*.test.js`.
- `pnpm lint` / `pnpm format`: Biome check / format. Format only files you touch.
- `pnpm knip`: unused files, exports and dependencies (part of `pnpm check`).
- `pnpm size`: size-limit budget per package, also part of `pnpm check` (`size-limit` in `package.json`).
- `lefthook.yml`: pre-commit runs Biome and `tsc` on staged files (`pnpm exec lefthook install`).

Use `pnpm` for everything (`pnpm exec ...`, never `npx`).

## Coding Style & Naming Conventions

Biome rules from `packages/config/biome.json` (two spaces, double quotes,
80 columns). TypeScript is strict. Named exports only, `import type` for
types, kebab-case file names. No magic strings or numbers: name them as
constants near their module. `@huyab/sso` must stay dependency-free and run on
Workers, Node >= 22 and browsers. `@huyab/e2e` stays plain JavaScript with
JSDoc types because Node cannot load TypeScript from `node_modules`.

Every export is a contract for other repos: changing a signature or behavior
is a breaking change and needs a new tag plus consumer updates.

## Testing Guidelines

Test observable behavior only: token accepted/rejected, middleware status and
`c.get("user")`, the local-only guard, the server's process group really
dying. No network: the SSO tests stub `fetch`, the e2e tests spawn local
processes on free ports.

## Commit & Pull Request Guidelines

Conventional Commits with an emoji and a scope, header under 80 characters,
e.g. `✨ feat(sso): add audience check`. To release: bump `version` in changed
packages, tag `vX.Y.Z` on `main`, push the tag, then bump consumers.

## Deploy & CI

CI only (`.github/workflows/ci.yml` calls `check.yml`). `kit` has no deploy: a
release is a tag pushed to `main`. Every repo that uses `kit` must run CI with
lint and check, and deploy only through Cloudflare Workers Builds, never from a
local machine. See `docs/AGENTS-SKELETON.md` (Delivery rule).

## Agent-Specific Instructions

Keep responses short and focused. Never commit secrets. Every machine runs
huyabhome `scripts/install-tools.sh`, which installs gitleaks and a global
pre-commit hook that scans staged changes. Do not bypass it: no
`git commit --no-verify`, no change to `core.hooksPath`. CI runs gitleaks on
every push and PR, so a leak that slips through blocks the merge. Layout follows
one grid: 4 columns on mobile, 12 columns from 48rem, defined in `ui-kit`
(`Container`, `Grid`, `Col`, tokens `--ui-grid-*`); apps do not define their own.
No native `alert()`, `confirm()` or `prompt()` in any repo: use the ui-kit popups
(`useConfirm`, `usePrompt`, Toast); `@huyab/config` lints it. UI primitives and design
tokens belong in `ui-kit`, not here and not hand-rolled in apps (see
`docs/ECOSYSTEM.md` section 4.3). Every screen fits one viewport with no
scrolling (`docs/ECOSYSTEM.md` section 4.5). Before changing an
export, check its consumers listed in `docs/ECOSYSTEM.md`.
Every repo keeps a full `.gitignore` and `.dockerignore` (rule: `kit/docs/AGENTS-SKELETON.md`, "Ignore files rule").
