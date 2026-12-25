# Phase 2, Step 1: Security and Dependency Upgrade

**Date:** 25 December 2026
**Status:** complete and checked on its own before any other Phase 2 change
**Deployment:** none. All changes are local and uncommitted.

## Result

| Dependency audit | Before | After |
|---|---|---|
| Critical | 6 | **0** |
| High | 88 | **0** |
| Moderate | 91 | 2 |
| Low | 9 | 0 |

The two remaining moderate advisories are both in `minimatch` 10, used only by the linting tools. They do not reach the website. The fix needs a new major version that the linting packages do not support yet.

## Versions

| Package | Before | After | Reason |
|---|---|---|---|
| `next` | 15.5.18 | **15.5.31** | Current patched release of the same major version. Next.js 16 was avoided because it would add breaking changes without being needed for security |
| `eslint-config-next` | 16.0.8 | **15.5.31** | Now matches Next.js |
| `eslint` | 9.39.1 | 9.39.5 | Maintenance release of the same major version |
| `@eslint/eslintrc` | not listed | 3.3.5 | Needed to load the Next.js 15 lint rules |
| `tailwindcss`, `@tailwindcss/postcss` | 4.1.11 | 4.3.5 | The old version installed a vulnerable `tar` package |
| `postcss` | ^8.5.6 | ^8.5.35 | Security fixes |
| `react`, `react-dom` | 19.2.6 | 19.2.6 | No change needed |
| `typescript` | 5.9.3 | 5.9.3 | No change needed |

## Removed packages

A search of the project found no use of these packages:

- `@google/genai`, `@hookform/resolvers`, `@next/bundle-analyzer`, `class-variance-authority`, `react-player`
- `firebase-tools`, `tw-animate-css`, `@tailwindcss/typography`

`firebase-tools` and `@google/genai` caused many of the critical and high advisories.

These belonged to the Cloudflare Workers setup, which your Vercel decision replaces:

- Packages `@opennextjs/cloudflare` and `wrangler`
- Files `wrangler.jsonc`, `open-next.config.ts` and `public/_headers`
- The commands `preview`, `deploy`, `upload`, `cf-typegen` and `cf-deploy`

This does not affect using Cloudflare as a CDN in front of Vercel. Nothing in your Cloudflare account was changed. All removed files can be restored from git.

## Configuration changes

- **`pnpm-workspace.yaml`:** pins patched versions of indirect packages such as `cross-spawn`, `nanoid` and `brace-expansion`.
- **`next.config.ts`:** no longer loads the Cloudflare Workers tool, no longer builds in "standalone" mode, and only allows remote images from TMDB. The unused Unsplash and Picsum permissions were removed.
- **`eslint.config.mjs`:** rewritten for Next.js 15. The duplicate `.eslintrc.json` was removed.
- **Builds now run lint.** Before, lint was skipped during builds. A lint error now stops a build.
- **`package.json`:** has a new `typecheck` command.

## Checks

| Check | Result |
|---|---|
| Install from the lockfile | Pass |
| Type check | Pass, 33 s |
| Production build | Pass, 201 s |
| Lint | 71 files: 4 errors, 268 warnings |
| Browser, 18 pages at desktop and mobile sizes | All loaded. The same faults as in Phase 1 and no new ones |

**About the lint numbers:** they cannot be compared directly with Phase 1 (28 errors). The version 15 rules do not include `set-state-in-effect`, which caused 27 of those errors, so they disappeared because the rules changed, not because the code was fixed. The new rules add checks for loose types. The 4 remaining errors are simple `prefer-const` cases, fixed in Step 2.

## Not verified

- A Vercel build. Nothing was deployed.
- Whether the live site could be attacked through the old version. It still runs the old version until you approve a deployment.
