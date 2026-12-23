# SDD ledger — plan: Web/home/docs/superpowers/plans/2026-12-05-web-home-fixes.md

Environment: Windows, Node v26.12.1, pnpm 12.14.0, node_modules present, branch `dev`.
Base commit: bf3ee2a (worktree already dirty before this plan: .env, .env.example,
package.json, pnpm-lock.yaml, src/assets/*.json, Background.vue, SakanaWidget.vue, vite.config.js).

Ruling: no isolated worktree, execute in place on `dev` — the repo has uncommitted user edits
(including .env) and a worktree/branch split would strand them — cost if wrong: my edits mix with
uncommitted work in one dirty tree, so the user must review the diff rather than cherry-pick a branch.
Ruling: no git commits during execution — committing would require staging the user's pre-existing
edits to the same files (Background.vue, package.json, vite.config.js, SakanaWidget.vue) — cost if
wrong: no per-task rollback points, so rollback is per-file/manual.
Ruling: Task 6 keeps the existing `VITE_WEATHER_KEY` client path (plus an optional proxy variable) and
documents the exposure instead of deleting the feature — `.env` is credential-denied so I cannot
confirm whether the key is public-by-design or private — cost if wrong: a public build may still carry
a key that should have moved server-side.

Pre-flight: Task 4 consumes Task 1's `getPlayerList`/`PlayerSourceError` contract (matches).
Task 2 consumes Task 5's `backgroundShow` semantics (no conflict). Task 8 re-exports through
`getTime.js` (kept API). Task 11 owns the test command referenced by all tasks.

## Execution result (2026-12-05, all 11 tasks implemented)

Verified: `node --test --test-isolation=none tests/` → 29 pass / 0 fail (exit 0);
`node .sfc-check.mjs` → 22 SFC compiled, 0 failed; every `src/**/*.js` passes `node --check`.
NOT verified: `vite build` — host sandbox denies child spawn (`[plugin externalize-deps] Error: spawn EPERM`
at `optimizeSafeRealPathSync`), so no production bundle, no browser run, no deployment, no external API call.

Task status: 1 done (playerSource.js + fetch JSON, JSONP removed from src); 2 done (wallpaper.js,
Background.vue local fallback + 5s watchdog + request token, App.vue 8s failsafe, main no longer v-if,
Loading pointer-events none); 3 done (engines >=20.19.0, Dockerfile node:22 + pnpm --frozen-lockfile,
.dockerignore excludes .env, workflow pnpm + node 22 + `pnpm test` + cname); 4 done (Player state machine,
await + AbortController, isReady guards, Music.vue resolveVolume/playerReady/keydown cleanup);
5 done (persist.js pick whitelist + migrateLegacySnapshot in main.js, exit-wallpaper button);
6 done (weather.js field guards, 0 ℃ preserved, optional VITE_WEATHER_PROXY, README exposure note);
7 done (Links/FriendSwiper/SocialLinks anchors + aria-labels + noopener, MoreSet noopener);
8 done (dateStats.js, getTime.js re-export, TimeCapsule invalid/future date → hidden);
9 done (VITE_SAKANA_WIDGET_IMG string + try/catch fallback); 10 done (512.png icon, serviceWorker guard);
11 done (test script, verify:sfc script, 6 test files, CI runs tests).

Deviations: `fetch-jsonp` stays in package.json (now unreferenced) to avoid frozen-lockfile churn;
`.sfc-check.mjs` is kept as the `verify:sfc` entry (sandbox denies file deletion, EPERM);
added `.gitattributes` (`* text=auto eol=lf`) because the write tool emits LF while the checkout is CRLF,
which otherwise inflates every diff to whole-file rewrites.
