# Maintenance Review: KiroWebSample

> **Date:** 2026-12-22
> **Branch reviewed:** `review/maintenance-report` (created from `fix/code-quality-improvements`, HEAD at the review commit)
> **Repo:** [DavePunzalan16/KiroWebSample](https://github.com/DavePunzalan16/KiroWebSample)
> **Reviewer:** Kiro agent (one-time review; recurring checks are automated, see the last section)

**Summary verdict:** the codebase is in genuinely good shape for a portfolio project. Typecheck, lint, tests, and the production build all pass, the project structure follows Next.js App Router conventions, and this branch additionally fixes the previously false-green test step, adds the missing `/about` and `/contact` routes, removes dead code, and adds a daily maintenance workflow. The two things that need your attention are (1) landing the open pull requests in the right order so `main` stops being a README-only branch with a broken link, and (2) planning a major-version upgrade of `next` to clear a critical security advisory.

---

## 1. Review snapshot

Everything below was measured on this branch, in this environment (Node v24.24.0, npm 11.4.2):

| Check | Result |
|-------|--------|
| `npm run typecheck` (`tsc --noEmit`) | exit 0, zero type errors, tests included |
| `npm run lint` (`next lint`) | exit 0, "No ESLint warnings or errors" |
| `npm test` (Jest) | exit 0, 12/12 passing in `src/lib/utils.test.ts` |
| `npm run build` (`next build`) | exit 0, routes `/`, `/_not-found`, `/about`, `/contact` |
| `npm audit` (full tree) | 6 vulnerabilities (1 moderate, 4 high, 1 critical) |
| `npm audit --omit=dev` (production only) | 2 vulnerabilities (1 high, 1 critical) |

`npm outdated` reports every major framework dependency at least one major behind latest; details and a safe upgrade order are in section 3.

---

## 2. GitHub state

Repository: https://github.com/DavePunzalan16/KiroWebSample

### Open issue

- **Issue #1, "kiro"** — body: "Fix alignment on the navigation bar". This is the only open issue. The alignment part is addressed below in the code review section (the Navbar now uses flexbox centering plus explicit list resets); the remaining work before closing it is a visual check in the browser and a small accessibility improvement.

### Open pull requests

- **PR #2 — "docs: add code review report with project setup guidance"** (branch `code-review/initial-report`). Adds `README.md` and `CODE_REVIEW.md`.
- **PR #3 — "feat: bootstrap Next.js + TypeScript project, fix navbar alignment, add CI/CD"** (branch `fix/code-quality-improvements`). Contains the whole application. The PR body states that it implements the recommendations from PR #2 and addresses Issue #1.

### Branch topology (the one thing that is currently broken)

`main` contains **only `README.md`**, and that README links to `CODE_REVIEW.md`, which does not exist on `main` — the link is broken there. The full application lives on `fix/code-quality-improvements` (PR #3), and the docs pair `README.md` + `CODE_REVIEW.md` lives on `code-review/initial-report` (PR #2).

**Why it matters:** `main` is the branch recruiters and hiring managers see first when they open the repo. A README that links to a missing file, and a `main` with no application code behind it, undersells work you have already done.

**How to fix it:** merge the pull requests (order discussed in section 7). After both are merged, click every link in the README on `main` to confirm none are broken. If you prefer to keep this branch's additions, merge or rebase this branch's work as well before deleting the branches.

### GitHub Actions

The **CI** workflow has exactly two runs, both completed successfully, both on branch `fix/code-quality-improvements` under `pull_request` events:

- [Run 49293623075](https://github.com/DavePunzalan16/KiroWebSample/actions/runs/49293623075) — head `cdf1175`, created 2026-12-14T13:09:01Z
- [Run 49292876825](https://github.com/DavePunzalan16/KiroWebSample/actions/runs/49292876825) — head `42bf695`, created 2026-12-14T13:05:06Z

There are no failing checks anywhere in the repo today. Note that those green runs predate this branch's fixes; the next push of any branch with these changes will produce a fresh, more meaningful green run because the test step now executes real tests.

---

## 3. Dependencies and security

### npm audit, the concrete numbers

Full tree: **6 vulnerabilities (1 moderate, 4 high, 1 critical)**. Production-only: **2 vulnerabilities (1 high, 1 critical)**. An `npm audit fix` without `--force` was already attempted on this branch; it could not lower either count because every remaining advisory needs a major-version bump. The chains are:

- **`next 14.2.35` — critical.** The audit flags the whole range `<=16.3.0-preview.10`, which includes every 14.x and 15.x release, so even staying current within major 14 does not clear it. The only audit-suggested fix is the breaking jump to `next@16.5.3`. Representative advisories: unauthenticated RCE in the Image Optimization API with AVIF/SVG files (GHSA-2xp9-vwfh-vxw4, GHSA-2464-fhr4-w9xw), RCE on Windows-hosted servers (GHSA-p293-qw3h-jr36), SSRF in rewrites (GHSA-p9j2-gv94-2wf4), middleware cache poisoning (GHSA-3g8h-86w9-wvmq), XSS via CSP nonces (GHSA-ffhc-5mcf-pf4q), DoS via Server Actions (GHSA-p3m5-59mp-jv5r), and HTTP request smuggling in rewrites (GHSA-ggv3-7p47-pfv8).
- **`postcss <=8.5.22`, bundled inside `next` — high.** XSS via unescaped `</style>` in stringify output (GHSA-qx2v-qp2m-jg93), arbitrary file read via an attacker-controlled `sourceMappingURL` in CSS comments (GHSA-6g55-p6wh-862q), plus the incomplete-fix follow-ups GHSA-fxqj-rqcc-2cmp and GHSA-r28c-9q8g-f849. Because this copy ships inside `next`, only upgrading `next` resolves it.
- **Dev-only chain: `glob` and `minimatch` under `eslint-config-next`.** `glob 9.0.0–13.0.7` (high): command injection via `-c/--cmd` with `shell:true` (GHSA-5j98-mcp5-4vw2) and AbortSignal cancellation bypass (GHSA-3g3m-2fjr-6pw4). `minimatch 7.0.0–11.0.7` (moderate): DoS via globparts amplification (GHSA-g3hv-75wg-m249) and `minimatch.escape()` literal mismatch (GHSA-c859-jr93-m5j4). These only resolve via an `eslint-config-next` major bump, which is why the non-forced `npm audit fix` could not reduce the counts.

**Exploitability caveat, stated plainly:** this app uses no Server Actions, no rewrites, no middleware, and no remote `next/image` patterns, so most of the Next.js advisories above have low practical risk for this project today. The severity is still critical, and the bundled-postcss chain travels with every deploy, so an upgrade path belongs on your roadmap rather than in the "ignore forever" pile.

### npm outdated, the full table

```
Package              Current    Wanted   Latest  Location                         Depended by
@types/node         20.19.43  20.19.43  26.6.12  node_modules/@types/node         KiroWebSample
@types/react         18.3.32   18.3.33  19.3.4  node_modules/@types/react        KiroWebSample
@types/react-dom      18.3.7   18.3.7   19.3.0  node_modules/@types/react-dom    KiroWebSample
eslint                8.57.1    8.57.1  10.17.0  node_modules/eslint              KiroWebSample
eslint-config-next   14.2.35   14.2.35  16.5.3  node_modules/eslint-config-next  KiroWebSample
next                 14.2.35   14.2.35  16.5.3  node_modules/next                KiroWebSample
react                18.3.1    18.3.1   19.3.1  node_modules/react               KiroWebSample
react-dom            18.3.1    18.3.1   19.3.1  node_modules/react-dom           KiroWebSample
tailwindcss           3.4.19    3.4.19   4.3.5  node_modules/tailwindcss         KiroWebSample
typescript             5.9.3    5.9.3    7.1.2  node_modules/typescript          KiroWebSample
```

`npm install` also prints deprecation warnings worth knowing about, the loudest being `eslint@8.57.1: This version is no longer supported` — ESLint 8 is end-of-life, and tooling around it (including flat-config support and current `eslint-config-next`) assumes 9+.

### Why the version ranges matter

`package.json` currently pins majors loosely: `"next": "14"`, `"react": "18"`, `"eslint": "^8"`, `"tailwindcss": "^3"`, `"typescript": "^5"`, `"eslint-config-next": "14"`. In semantic versioning (semver), a version is `MAJOR.MINOR.PATCH`: patch fixes bugs, minor adds features safely, and major can break your code. A range like `"14"` means "any 14.x", so "Wanted" in the table equals "Current" for those packages — Dependabot can only ever move you inside major 14. That is why every framework here is a full major (or more) behind latest and why audit fixes that live in a new major can never arrive automatically.

**How to fix it, in a safe order:**

1. First, make small ranges explicit and upgrade patch/minor levels freely — these are the safe semver moves:
   ```bash
   npm install next@^14.2.35 react@^18.3.1 react-dom@^18.3.1
   ```
2. Then take major upgrades **one at a time, each behind its own pull request**, so CI tells you exactly which major broke what:
   ```bash
   npm install next@15 eslint-config-next@15   # PR: "chore: upgrade next 14 -> 15"
   npm install next@16 eslint-config-next@16   # separate PR after the first is green
   ```
   `next@16` is the release that clears the critical advisory and the bundled `postcss` chain, which is the security payoff.
3. React 19, Tailwind 4, ESLint 9/10 flat config, and TypeScript 6/7 are follow-ups of their own; do not batch them into the Next upgrade PR.

---

## 4. CI and automation

### What `.github/workflows/ci.yml` does well

It runs on pushes and pull requests to `main`, checks out the code, sets up Node 20 with npm caching, installs with `npm ci` (reproducible, lockfile-respecting install), then runs typecheck, lint, tests, and build. That is exactly the shape hiring managers like to see: cheap, fast, and catching the four main classes of regression.

### The false green, now fixed

Previously the `test` script was `echo "Tests written but Jest setup required - see README" && exit 0`. CI ran `npm test -- --passWithNoTests`, the echo exited 0, and the step showed green even though no test ever executed. That is called a **false green**: a passing check that verifies nothing. It is worse than a red build because it manufactures confidence.

**What was found:** `src/lib/utils.test.ts` was written in Jest style, but `jest`, `ts-jest`, and `@types/jest` were not devDependencies, and `tsconfig.json` excluded `**/*.test.ts` so tests were not even typechecked.

**How it was fixed on this branch (commit `74f9a06`):** the test script is now `jest`, the three Jest devDependencies are pinned at `^29` (compatible with TypeScript 5 and Node 20 in CI), a `jest` block configures the `ts-jest` preset with `testEnvironment: node`, roots under `src`, and `testMatch: **/*.test.ts`, `package-lock.json` was regenerated so `npm ci` keeps working, and the test-file exclusions were removed from `tsconfig.json`. Result: 12/12 tests pass, and a deliberate type error in the test file now fails `npm run typecheck`. Jest also honors the `--passWithNoTests` flag CI passes, so CI runs the real suite unchanged.

### The new daily maintenance workflow

`.github/workflows/maintenance.yml` runs on a schedule (`cron 0 6 * * *`, daily at 06:00 UTC) and on demand via `workflow_dispatch`. It checks out the repo, sets up Node 20 with npm cache, runs `npm ci`, `npm audit --audit-level=critical` (with `continue-on-error: true` so a security finding does not block the rest), then typecheck, lint, tests, and build. This is the durable replacement for a human or assistant checking the repo by hand every day; see section 8.

---

## 5. Code review findings

Each finding below follows the same shape: what was found, why it matters, and how to fix it. Findings marked **Resolved** are already fixed on this branch; the rest are your next steps.

### 5.1 Navbar links to `/about` and `/contact` 404ed — **Resolved**

**What was found:** `src/components/Navbar.tsx` renders links to `/about` and `/contact`, but no routes existed for them; the build route table listed only `/` and `/_not-found`. A visitor clicking those links hit a 404.

**Why it matters:** broken navigation is the first thing any user (or reviewer) clicks. It signals untested UI rather than an honest gap.

**How it was fixed:** `src/app/about/page.tsx` and `src/app/contact/page.tsx` now exist as simple server components with the same centered-section styling as the home page, and the build route table confirms `/`, `/_not-found`, `/about`, `/contact`. Add any further real content gradually; an honest short page beats a dead link.

### 5.2 Test suite was a false green — **Resolved**

Covered in section 4: Jest is installed and wired, 12/12 tests pass, and tests are now inside the typecheck. Keep the habit of running `npm test` before every push.

### 5.3 Unused `ApiResponse<T>` interface — **Resolved**

**What was found:** `src/types/index.ts` exported `ApiResponse<T>` although nothing in `src/` imported it, because the app has no fetch layer yet.

**Why it matters:** this is **dead code** — code with no caller. Dead code misleads readers about what the app actually does and grows maintenance cost for zero benefit.

**How it was fixed:** the interface was removed. When you add real data fetching, reintroduce it alongside the code that uses it, for example a typed `fetch` wrapper whose return type is `Promise<ApiResponse<User>>`.

### 5.4 Redundant variant fallback in Button — **Resolved**

**What was found:** `src/components/ui/Button.tsx` read `variants[variant ?? "primary"]` even though the destructured parameter already defaults `variant` to `"primary"`, and the lookup table is typed `Record<NonNullable<ButtonProps["variant"]>, string>`.

**Why it matters:** duplicated fallbacks are a small lie about where the default lives. When someone later changes the destructuring default, the `??` branch silently disagrees.

**How it was fixed:** the lookup is now `variants[variant]`, with the default owned solely by the destructuring. One source of truth.

### 5.5 `Button`, `cn`, and `formatRelativeDate` have no production caller — **Open**

**What was found:** `src/components/ui/Button.tsx`, `src/lib/utils.ts` (`cn`, `formatRelativeDate`), and the `ButtonProps` interface in `src/types/index.ts` are exercised only by tests, if at all. No page imports `Button`; `cn` is used solely inside `Button.tsx` itself; `formatRelativeDate` is used nowhere outside its test file.

**Why it matters:** these are well-written pieces (nice variants map, honest `cn` docstring that explains it does not resolve Tailwind conflicts), but until a page uses them they are dead code from the user's perspective, and reviewers can tell.

**How to fix it:** wire `Button` into the home page and put `formatRelativeDate` to work in a visible spot. For example, replace the closing paragraph of `src/app/page.tsx` with a demo section that also documents the component:

```tsx
import Button from "@/components/ui/Button";

export default function HomePage() {
  return (
    <section className="flex flex-col items-center justify-center min-h-[60vh] text-center">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Welcome to KiroWebSample</h1>
      <p className="text-lg text-gray-600 max-w-xl mb-8">
        A sample Next.js + TypeScript web application demonstrating modern React conventions,
        Tailwind CSS styling, and professional project structure.
      </p>
      <div className="flex items-center gap-4">
        <Button variant="primary">Get started</Button>
        <Button variant="secondary">Learn more</Button>
        <Button variant="ghost">Skip</Button>
      </div>
    </section>
  );
}
```

If you later add a "last updated" line anywhere, render it with `formatRelativeDate(new Date(repoPushTime))`; until then consider deleting the function and its tests rather than keeping an unused export, since tests alone do not make code alive.

### 5.6 `next.config.js` could be typed — **Open**

**What was found:** `next.config.js` is a plain JS file with a `@type` JSDoc annotation. Next.js supports a typed `next.config.ts`.

**Why it matters:** TypeScript config files get real autocomplete and compile-time checking instead of comment-based hints, and it removes one untyped file from an otherwise fully typed project.

**How to fix it:** rename the file to `next.config.ts` and write:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

Verify with `npm run build` before committing; delete the old `.js` file in the same commit.

### 5.7 Navbar accessibility — **Open**

**What was found:** `src/components/Navbar.tsx` renders `<nav className="flex items-center justify-between ...">` without an accessible name, and the nav links rely on `hover:text-blue-600` with no visible keyboard focus style (`Button.tsx` does have `focus:ring` classes, so the gap is Navbar-specific).

**Why it matters:** screen readers announce an unlabeled `nav` as just "navigation", which is unusable when a page has more than one; keyboard users tabbing through the links get little or no visual feedback. Accessibility is a topic interviewers increasingly ask about, and fixes this small are cheap.

**How to fix it:**

```tsx
<nav aria-label="Main navigation" className="flex items-center justify-between px-6 py-4 bg-white shadow-sm border-b border-gray-100">
```

and give each link a focus ring by changing the `NavLink` className in `src/components/Navbar.tsx`:

```tsx
className="text-gray-600 hover:text-blue-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 rounded transition-colors font-medium"
```

`focus-visible` styles only appear for keyboard users, not mouse clicks, which is exactly the behavior you want.

### 5.8 Issue #1: navigation bar alignment — **Mostly resolved, one check left**

**What was found:** Issue #1 asks to fix alignment on the navigation bar. The current implementation centers the brand and link rows vertically and spreads them apart with `flex items-center justify-between` on the `<nav>` in `src/components/Navbar.tsx`, and the `<ul>` carries `list-none m-0 p-0` so browser default list margins and padding cannot push the row out of alignment.

**Why it matters:** vertical misalignment between the brand text and the link row is the classic symptom the issue describes, and it is exactly what these utility classes address; the reset classes matter because default `ul` indentation offsets the link row even under flexbox.

**How to finish it:** run `npm run dev`, open http://localhost:3000, and look at the bar at a narrow and a wide viewport width. If it renders evenly aligned, comment on Issue #1 with a screenshot confirming the fix (screenshots make issue closures credible), apply the `aria-label` change from 5.7 in the same commit if you wish, then close the issue referencing the commit or PR that fixed it.

### 5.9 `CODE_REVIEW.md` overlaps this report — **Open**

**What was found:** the existing 32KB `CODE_REVIEW.md` was written when the repository was empty, so it reviews a repo state that no longer exists and overlaps heavily with this file (setup guidance, structure, TypeScript practices, Issue #1).

**Why it matters:** two large review documents with different dates and different realities confuse readers about which one is current, and stale advice in the older one erodes trust in both.

**How to fix it (one simple recommendation):** keep `CODE_REVIEW.md` as the historical "empty repo" review, and replace its body with a two-line note linking to `REVIEW.md` as the current report. Do not fold it into `docs/`; one redirection is enough and keeps the PR history legible.

---

## 6. Structure and documentation

**What is already good, and worth keeping:**

- `src/` layout with App Router (`src/app`), components split into feature components (`src/components/Navbar.tsx`) and primitives (`src/components/ui/Button.tsx`), colocated utilities and tests (`src/lib/utils.ts` + `utils.test.ts`), and a shared types module (`src/types/index.ts`). This mirrors what `create-next-app` and most production repos do.
- The `@/*` import alias configured in `tsconfig.json` keeps imports short and refactor-safe (`import Navbar from "@/components/Navbar"`).
- `strict: true` TypeScript with `tsc --noEmit` in CI — the single highest-value TypeScript setting.
- The README's scripts table and project structure tree are accurate as of this branch, including the new pages, `ui/Button.tsx`, `lib/utils.test.ts`, and the maintenance workflow. Keep updating that tree whenever you add a file; an outdated structure listing is the most common doc rot.

**Concrete gaps, in priority order:**

1. **Add a `LICENSE`.** **Why it matters:** a repo without a license is "all rights reserved" by default, which means nobody may legally reuse your code — a surprising signal in a portfolio meant to demonstrate openness. **How to fix:** pick MIT, add a `LICENSE` file with your name and year, and reference it in the README.
2. **Add an `engines` field to `package.json`.** **Why it matters:** CI uses Node 20 and the README asks for Node 20+, but nothing enforces it, so a contributor on Node 16 gets confusing errors instead of a clear message. **How to fix:**
   ```json
   "engines": { "node": ">=20" }
   ```
   Optionally tighten the loose major ranges (`"next": "14"` and friends) to caret-pinned minor ranges such as `"next": "^14.2.35"` so patch and minor updates arrive while majors stay deliberate — see section 3.
3. **Add a short `CONTRIBUTING.md`.** **Why it matters:** it tells reviewers you know your own workflow: `npm ci`, `npm run typecheck`, `npm test`, `npm run build` before opening a PR, conventional commit messages, one change per PR. **How to fix:** half a page covering setup, the verification commands, and commit style is plenty at this size.
4. **Fold the CODE_REVIEW.md decision** from finding 5.9 into the same docs commit as the LICENSE and CONTRIBUTING additions.

---

## 7. Internship and job-search prioritization

Ranked so each step either unblocks the next or builds a portfolio-relevant skill:

| # | Action | Why it grows you as an engineer |
|---|--------|-------------------------------|
| 1 | **Merge PR #3, then PR #2** (or rebase PR #2 onto PR #3's branch). Merge order tradeoff, briefly: merging #3 first puts the real application on `main` and leaves #2's README/CODE_REVIEW.md additions as a clean docs-only PR — the easy direction, because docs merging into an app tree rarely conflicts, while the app merging into a README-only main forces conflict resolution. Merging #2 first keeps `main` docs-only longer and forces #3 to rebase, gaining nothing. After both merge, verify the README's CODE_REVIEW.md link resolves on `main`. | Practicing branch topology and merge-order reasoning is core collaboration skill; interviews ask "how do you land overlapping PRs". |
| 2 | **Close Issue #1 after visual verification** (see 5.8): screenshot the rendered navbar, comment on the issue, add the `aria-label` and `focus-visible` polish from 5.7, then close it referencing the fixing commit. | Closing issues with evidence demonstrates follow-through and accessibility awareness, both visible on your profile. |
| 3 | **Add a React Testing Library component test for Navbar** as your next skill stretch. Install `@testing-library/react` and `jest-environment-jsdom`, then add `src/components/Navbar.test.tsx`: render `<Navbar />` and assert the three links exist, e.g. `expect(screen.getAllByRole("listitem").length + screen.getAllByRole("link").length).toBeGreaterThanOrEqual(3)`, or simplest of all `expect(container.querySelectorAll("nav a")).toHaveLength(4)`. A minimal shape: `render(<Navbar />); expect(container.querySelectorAll("nav ul a")).toHaveLength(3);`. Configure Jest with `testEnvironment: "jsdom"` and `testMatch: ["**/*.test.ts", "**/*.test.tsx"]`. | Moves you from pure-function tests to component testing, the standard React interview talking point. |
| 4 | **Practice a major upgrade PR: `next` 14 → 15, then 15 → 16**, one major per PR, following section 3. The security payoff is concrete: the 16.x line clears the critical `next` advisory and the bundled `postcss` chain, dropping the audit to the dev-only glob/minimatch set. | Demonstrates you can execute a risky upgrade safely behind CI, and gives you a true story about CVE-driven prioritization. |
| 5 | **Migrate ESLint 8 → 9 flat config** (`eslint.config.mjs`), resolving the EOL deprecation warning and the dev-chain glob/minimatch advisories via the `eslint-config-next` bump. | Flat config is the current ecosystem default; having done the migration is a differentiator. |
| 6 | **Add a `LICENSE` and a short `CONTRIBUTING.md`** per section 6. | Signals professional repository hygiene to anyone evaluating your GitHub. |
| 7 | **Keep reviewing the weekly Dependabot queue** already configured in `.github/dependabot.yml` — triage its PRs weekly rather than letting them pile up. | Habitual dependency triage is exactly what maintenance rotations look like on the job. |

---

## 8. About "review my repository every day"

Stated plainly: an AI assistant cannot run on a calendar in this environment, so a literal daily review by this assistant is not possible, and this report is a one-time deep pass. Recurring coverage now comes from two durable mechanisms in the repo itself:

- **`.github/workflows/maintenance.yml`** runs daily at 06:00 UTC (`cron 0 6 * * *`) and can also be triggered manually from the Actions tab via workflow dispatch. It installs dependencies with `npm ci`, reports critical security advisories through `npm audit --audit-level=critical` (non-blocking so the remaining steps still run), then reruns typecheck, lint, tests, and the production build. Any regression shows up as a failed workflow run.
- **Dependabot**, configured in `.github/dependabot.yml`, opens weekly pull requests for npm dependency updates.

Where to watch for problems, in the GitHub UI:

- the **Actions tab** for failed `Daily Maintenance` or `CI` runs — a failure email or notification is your daily-review signal;
- the **pull request queue** for Dependabot's weekly update PRs — review and merge or close them rather than letting them age;
- the `npm audit` step inside the daily run for newly published critical advisories (it currently reports the known `next` critical finding, which is exactly the upgrade driver in section 3).

One action remains yours: pushing this branch and opening a pull request for it was intentionally left undone here, so the review report and its fixes reach GitHub only when you push `review/maintenance-report` and open the PR yourself.

---

*End of review. Every finding above cites a real file, command output, or GitHub artifact from this session, and each open item has a copy-pasteable next step.*
