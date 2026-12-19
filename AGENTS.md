<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

## Project commands

- Install: `npm install` (npm; `package-lock.json` is the lockfile).
- Dev server: `npm run dev`; production: `npm run build` then `npm start`.
- Lint: `npm run lint` (ESLint 10 flat config; no `next lint`). Focus a file with `npx eslint src/path/file.tsx`.
- Typecheck: `npx tsc --noEmit` (no typecheck script). No test framework or test script exists.

## Architecture and conventions

- Next App Router lives under `src/app`, with `@/*` aliased to `src/*`.
- Route groups: `(public)` adds Navbar/Footer, `(auth)` provides the auth header/footer shell, and `dashboard` wraps pages in `DashboardShell`. `/dashboard` redirects to `/dashboard/admin`.
- Role workspaces are inferred from the URL prefix (`/dashboard/admin|doctor|patient`), not from an authenticated session. There is no middleware or route protection. Navigation config, role metadata, and breadcrumb labels live in `src/lib/navigation.ts`; duplicate path-based role helpers also exist in `src/components/dashboard/shared/roles.ts`.
- Dashboard pages currently use hardcoded demo users and mock data (`src/lib/dashboard-data.ts`). Several routes are still `ModulePlaceholder`/`PagePlaceholder` stubs, so check a page before assuming a feature exists.
- Better Auth is configured for MongoDB in `src/lib/auth.ts` (db name `caresync`; custom user fields include `role`, doctor credentials, and `verificationStatus`). The client is `src/lib/auth-client.ts` and the handler is `src/app/api/auth/[...all]/route.ts`.
- Real auth screens are `/sign-in` and `/sign-up`; `/login` and `/register` are older placeholder routes. Google sign-in is wired in the UI but no `socialProviders` are configured in `src/lib/auth.ts`.
- Env vars read by the app: `BETTER_AUTH_URL`, `BETTER_AUTH_SECRET`, `MONGODB_URI`, and `NEXT_PUBLIC_IMGBB_API_KEY` (used by sign-up image upload; not present in the local `.env`).

## Styling and toolchain gotchas

- Tailwind CSS v4 is loaded through the `@tailwindcss/turbopack` rule in `next.config.ts`; there is no PostCSS config. Theme tokens and `.dark` overrides are in `src/app/globals.css`. Theme preference uses localStorage key `caresync-theme`.
- UI components follow shadcn `base-nova` style built on `@base-ui/react` primitives (not Radix). Import `cn` from `@/lib/utils` (it re-exports the npm `cn` package).
- `next.config.ts` enables `cacheComponents`, `partialPrefetching`, and `reactCompiler`. This Next.js version differs from older releases; consult `node_modules/next/dist/docs/` before using Next APIs.
