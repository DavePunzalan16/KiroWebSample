# Maintenance Review: KiroWebSample

> **Date:** 2026-12-22
> **Branch reviewed:** `review/maintenance-report` (created from `fix/code-quality-improvements`, HEAD at the review commit)
> **Repo:** [DavePunzalan16/KiroWebSample](https://github.com/DavePunzalan16/KiroWebSample)
> **Reviewer:** Kiro agent (one-time review; recurring checks are automated, see the last section)
> **Latest pass:** 2027-01-02 (accuracy pass over this report; see section 9.10)

**Summary verdict:** the codebase is in genuinely good shape for a portfolio project. Typecheck, lint, tests, and the production build all pass, the project structure follows Next.js App Router conventions, and this branch additionally fixes the previously false-green test step, adds the missing `/about` and `/contact` routes, removes dead code, and adds a daily maintenance workflow. The two things that need your attention are (1) landing the open pull requests in the right order so `main` stops being a README-only branch with a broken link, and (2) planning a major-version upgrade of `next` to clear a critical security advisory.

---

## 1. Review snapshot

Everything below was measured on this branch, in this environment (Node v24.24.0, npm 11.4.2), and most recently re-measured on 2027-01-02; stale counts from earlier passes have been corrected in place (see 9.10):

| Check | Result |
|-------|--------|
| `npm run typecheck` (`tsc --noEmit`) | exit 0, zero type errors, tests included |
| `npm run lint` (`next lint`) | exit 0, "No ESLint warnings or errors" |
| `npm test` (Jest) | exit 0, 21/21 passing across `src/lib/utils.test.ts`, `src/components/Navbar.test.tsx`, and `src/components/ui/Button.test.tsx` |
| `npm run build` (`next build`) | exit 0, routes `/`, `/_not-found`, `/about`, `/contact` |
| `npm audit` (full tree) | 11 vulnerabilities (2 moderate, 8 high, 1 critical); `npm audit --audit-level=critical` exits 1 |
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

Full tree: **11 vulnerabilities (2 moderate, 8 high, 1 critical)**. Production-only: **2 vulnerabilities (1 high, 1 critical)**. An `npm audit fix` without `--force` was already attempted on this branch; it could not lower either count because every remaining advisory needs a major-version bump. The chains are:

- **`next 14.2.35` — critical.** The audit flags the whole range `<=16.3.0-preview.10`, which includes every 14.x and 15.x release, so even staying current within major 14 does not clear it. The only audit-suggested fix is the breaking jump to `next@16.5.3`. Representative advisories: unauthenticated RCE in the Image Optimization API with AVIF/SVG files (GHSA-2xp9-vwfh-vxw4, GHSA-2464-fhr4-w9xw), RCE on Windows-hosted servers (GHSA-p293-qw3h-jr36), SSRF in rewrites (GHSA-p9j2-gv94-2wf4), middleware cache poisoning (GHSA-3g8h-86w9-wvmq), XSS via CSP nonces (GHSA-ffhc-5mcf-pf4q), DoS via Server Actions (GHSA-p3m5-59mp-jv5r), and HTTP request smuggling in rewrites (GHSA-ggv3-7p47-pfv8).
- **`postcss <=8.5.22`, bundled inside `next` — high.** XSS via unescaped `</style>` in stringify output (GHSA-qx2v-qp2m-jg93), arbitrary file read via an attacker-controlled `sourceMappingURL` in CSS comments (GHSA-6g55-p6wh-862q), plus the incomplete-fix follow-ups GHSA-fxqj-rqcc-2cmp and GHSA-r28c-9q8g-f849. Because this copy ships inside `next`, only upgrading `next` resolves it.
- **Dev-only chain: `glob` and `minimatch` under `eslint-config-next`.** `glob 9.0.0–15.0.13` (high): command injection via `-c/--cmd` with `shell:true` (GHSA-5j98-mcp5-4vw2), AbortSignal cancellation bypass (GHSA-3g3m-2fjr-6pw4), and a `childrenIgnored()` bypass for literal path prefixes (GHSA-w4g8-mp59-hhc3). `minimatch 7.0.0–11.0.24` (moderate) now carries five advisories, including DoS via globparts amplification (GHSA-g3hv-75wg-m249), `minimatch.escape()` literal mismatch (GHSA-c859-jr93-m5j4), superlinear compile-time CPU DoS in `mergeRows` (GHSA-p9q2-3w37-w9wr), DFA cache-eviction memory retention (GHSA-69rp-mmxg-f33g), and cache-weight heap exhaustion (GHSA-x3pc-7mcg-p4r2); the sibling `@isaacs/nonrecursive-glob-match` chain contributes the same DFA-eviction advisory (GHSA-69rp-mmxg-f33g) as the second moderate finding. These only resolve via an `eslint-config-next` major bump, which is why the non-forced `npm audit fix` cannot reduce the counts.
- **Dev-only chain: `parse5` under the jsdom test stack.** `parse5 7.0.0–8.1.0` (high): denial of service through incorrect low-surrogate pairing (GHSA-wp8c-jm64-5g84). It sits under `jest-environment-jsdom` → `@types/jsdom` → `jsdom`, and the audit's only suggested fix is the breaking `jest-environment-jsdom@30.4.1`.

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

`package.json` now pins caret ranges inside the current major (`next ^14.2.35`, `react ^18.3.1`, `eslint-config-next ^14.2.35`, and tightened carets for the rest), so patch and minor updates arrive automatically while major upgrades stay deliberate; see 9.1 for how that was changed. In semantic versioning (semver), a version is `MAJOR.MINOR.PATCH`: patch fixes bugs, minor adds features safely, and major can break your code. A caret range like `^14.2.35` means "any 14.x at or above 14.2.35", so Dependabot can move you freely inside major 14 but never across to 15 or 16. That is why every framework here is still a full major (or more) behind latest, and why audit fixes that live in a new major can never arrive automatically.

**How to fix it, in a safe order:**

1. First, keep the caret ranges current at the patch/minor level; these are the safe semver moves, and `npm install` plus the weekly Dependabot queue already delivers them:
   ```bash
   npm install   # refreshes every package to the newest release allowed by its caret range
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

**How it was fixed on this branch (commit `74f9a06`):** the test script is now `jest`, the three Jest devDependencies are pinned at `^29` (compatible with TypeScript 5 and Node 20 in CI), a `jest` block configures the `ts-jest` preset with `testEnvironment: node` (component suites opt into jsdom via `@jest-environment` docblocks; see 9.6), roots under `src`, and a `testMatch` list covering both `**/*.test.ts` and `**/*.test.tsx`. `package-lock.json` was regenerated so `npm ci` keeps working, and the test-file exclusions were removed from `tsconfig.json`. Result: the suite executes real tests, 21/21 across the three suites listed in section 1, and a deliberate type error in the test file now fails `npm run typecheck`. The leftover `--passWithNoTests` flag CI used to pass was later removed (see 9.2), so an empty-suite accident fails loudly instead of passing vacuously.

### The new daily maintenance workflow

`.github/workflows/maintenance.yml` runs on a schedule (`cron 0 6 * * *`, daily at 06:00 UTC) and on demand via `workflow_dispatch`. It checks out the repo, sets up Node 20 with npm cache, runs `npm ci`, then `npm audit --audit-level=critical` as a failing step (no `continue-on-error`, so a critical advisory turns the run red; see 9.3), then typecheck, lint, tests, and build. This is the durable replacement for a human or assistant checking the repo by hand every day; see section 8.

---

## 5. Code review findings

Each finding below follows the same shape: what was found, why it matters, and how to fix it. Findings marked **Resolved** are already fixed on this branch; the rest are your next steps.

### 5.1 Navbar links to `/about` and `/contact` 404ed — **Resolved**

**What was found:** `src/components/Navbar.tsx` renders links to `/about` and `/contact`, but no routes existed for them; the build route table listed only `/` and `/_not-found`. A visitor clicking those links hit a 404.

**Why it matters:** broken navigation is the first thing any user (or reviewer) clicks. It signals untested UI rather than an honest gap.

**How it was fixed:** `src/app/about/page.tsx` and `src/app/contact/page.tsx` now exist as simple server components with the same centered-section styling as the home page, and the build route table confirms `/`, `/_not-found`, `/about`, `/contact`. Add any further real content gradually; an honest short page beats a dead link.

### 5.2 Test suite was a false green — **Resolved**

Covered in section 4: Jest is installed and wired, the full suite passes (21/21 across the three suites), and tests are now inside the typecheck. Keep the habit of running `npm test` before every push.

### 5.3 Unused `ApiResponse<T>` interface — **Resolved**

**What was found:** `src/types/index.ts` exported `ApiResponse<T>` although nothing in `src/` imported it, because the app has no fetch layer yet.

**Why it matters:** this is **dead code** — code with no caller. Dead code misleads readers about what the app actually does and grows maintenance cost for zero benefit.

**How it was fixed:** the interface was removed. When you add real data fetching, reintroduce it alongside the code that uses it, for example a typed `fetch` wrapper whose return type is `Promise<ApiResponse<User>>`.

### 5.4 Redundant variant fallback in Button — **Resolved**

**What was found:** `src/components/ui/Button.tsx` read `variants[variant ?? "primary"]` even though the destructured parameter already defaults `variant` to `"primary"`, and the lookup table is typed `Record<NonNullable<ButtonProps["variant"]>, string>`.

**Why it matters:** duplicated fallbacks are a small lie about where the default lives. When someone later changes the destructuring default, the `??` branch silently disagrees.

**How it was fixed:** the lookup is now `variants[variant]`, with the default owned solely by the destructuring. One source of truth.

### 5.5 `Button`, `cn`, and `formatRelativeDate` have no production caller — **Resolved (see 9.4 and 9.10)**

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

**Resolution:** section 9.4 wired `Button`, its variant row, and `formatRelativeDate` into the home page; section 9.10 then replaced the relative date line with a stable absolute string (the static prerender froze the relative one) and kept `formatRelativeDate` in `src/lib/utils.ts` with its unit tests as documented future use until a genuinely dynamic timestamp exists.

### 5.6 `next.config.js` could be typed — **Deferred to the Next 15 upgrade (see 9.7)**

**What was found:** `next.config.js` is a plain JS file with a `@type` JSDoc annotation. Next.js supports a typed `next.config.ts`.

**Why it matters:** TypeScript config files get real autocomplete and compile-time checking instead of comment-based hints, and it removes one untyped file from an otherwise fully typed project.

**How to fix it:** rename the file to `next.config.ts` and write:

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

Verify with `npm run build` before committing; delete the old `.js` file in the same commit.

### 5.7 Navbar accessibility — **Resolved (see 9.5)**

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

### 5.9 `CODE_REVIEW.md` overlaps this report — **Resolved (see 9.8)**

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
2. **`engines` field and explicit dependency ranges — resolved (see 9.1).** CI uses Node 20 and the README asks for Node 20+ and npm 10+, and `package.json` now enforces both through `"engines": { "node": ">=20", "npm": ">=10" }`, so a contributor on an old runtime gets a clear message instead of confusing install errors. Dependencies also use caret-pinned minor ranges (for example `"next": "^14.2.35"`), so patch and minor updates arrive while majors stay deliberate; see section 3.
3. **Add a short `CONTRIBUTING.md`.** **Why it matters:** it tells reviewers you know your own workflow: `npm ci`, `npm run typecheck`, `npm test`, `npm run build` before opening a PR, conventional commit messages, one change per PR. **How to fix:** half a page covering setup, the verification commands, and commit style is plenty at this size.
4. **Fold the CODE_REVIEW.md decision** from finding 5.9 into the same docs commit as the LICENSE and CONTRIBUTING additions.

---

## 7. Internship and job-search prioritization

Ranked so each step either unblocks the next or builds a portfolio-relevant skill:

Status note (2027-01-02): item 3 is done on this branch (the Navbar suite in 9.6 plus the Button suite in 9.10); items 1, 2, 4, 5, 6, and 7 remain open roadmap work.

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

- **`.github/workflows/maintenance.yml`** runs daily at 06:00 UTC (`cron 0 6 * * *`) and can also be triggered manually from the Actions tab via workflow dispatch. It installs dependencies with `npm ci`, then runs `npm audit --audit-level=critical` as a failing step (no `continue-on-error`, so a critical advisory turns the run red; see 9.3), then reruns typecheck, lint, tests, and the production build. Any regression shows up as a failed workflow run.
- **Dependabot**, configured in `.github/dependabot.yml`, opens weekly pull requests for npm dependency updates.

Where to watch for problems, in the GitHub UI:

- the **Actions tab** for failed `Daily Maintenance` or `CI` runs — a failure email or notification is your daily-review signal;
- the **pull request queue** for Dependabot's weekly update PRs — review and merge or close them rather than letting them age;
- the `npm audit` step inside the daily run for newly published critical advisories (it currently reports the known `next` critical finding, which is exactly the upgrade driver in section 3).

One action remains yours: pushing this branch and opening a pull request for it was intentionally left undone here, so the review report and its fixes reach GitHub only when you push `review/maintenance-report` and open the PR yourself.

---

*End of review. Every finding above cites a real file, command output, or GitHub artifact from this session, and each open item has a copy-pasteable next step.*

---

## 9. Follow-up review: second pass (2026-12-22)

This section records the follow-up pass over the same branch after the findings above, including everything that was changed in response. The one-line verdict: the automation and code-quality gaps called out in sections 4 and 5 are closed on this branch; the critical `next` advisory still requires the staged major upgrades described in section 3, which stay out of scope for this pass by design.

Verified on this branch after all changes below, in this environment (Node v24.24.0, npm 11.4.2):

| Check | Result |
|-------|--------|
| `npm ci` | exit 0, lockfile reproducible from `package.json` |
| `npm run typecheck` (`tsc --noEmit`) | exit 0, zero type errors |
| `npm run lint` (`next lint`) | exit 0, no ESLint warnings or errors |
| `npm test` (Jest) | exit 0, 21/21 passing across `src/lib/utils.test.ts`, `src/components/Navbar.test.tsx`, and `src/components/ui/Button.test.tsx` |
| `npm run build` (`next build`) | exit 0, routes `/`, `/_not-found`, `/about`, `/contact` |
| `npm audit` | 11 vulnerabilities (2 moderate, 8 high, 1 critical); the critical is still the `next` chain, and `npm audit --audit-level=critical` exits 1 |

### 9.1 Dependency ranges now let patch and minor fixes arrive (resolves the engine part of section 6)

**What was wrong:** `package.json` pinned whole majors (`"next": "14"`, `"react": "18"`, `"react-dom": "18"`, `"eslint-config-next": "14"`). In semver terms that means "any 14.x", so `npm audit fix` and Dependabot could never move those packages even inside the current major, and patch-level security fixes sat unfetched. There was also no `engines` field, so nothing told a contributor on an old Node that Node 20 is required.

**Why it matters:** most security advisories are fixed in patch or minor releases. A frozen major range means the safe half of semver updates never reach you, and the missing engines field turns "wrong Node version" into confusing install errors instead of a clear message.

**How it was fixed:** dependencies now use caret ranges inside the current major (`next ^14.2.35`, `react ^18.3.1`, `react-dom ^18.3.1`, `eslint-config-next ^14.2.35`, and tightened carets for the rest), and `package.json` gained `"engines": { "node": ">=20" }`. `package-lock.json` was regenerated with `npm install` and then verified with a clean `npm ci`, so reproducible installs still hold. Majors stay deliberate: section 3 keeps the one-major-per-PR upgrade plan, which is also the only path that clears the critical `next` advisory (its vulnerable range spans every 14.x and 15.x release).

Note: installing the jsdom-based component test stack (see 9.6) added dev-only packages, which is why the audit count rose from 6 to the current 11 (the jsdom stack contributes the dev-only `parse5` chain now listed in section 3). None of the additions are production dependencies, and the single critical finding is unchanged.

### 9.2 CI now covers stacked pull requests (resolves a gap in section 4)

**What was wrong:** `.github/workflows/ci.yml` filtered `pull_request` events to `branches: [main]`. A stacked PR whose base branch is another feature branch, like PR #4 on top of the PR #3 branch, therefore got no CI run at all.

**Why it matters:** the whole point of the pipeline is that every change is checked before merge. A trigger filter that silently skips some PRs produces unreviewed code exactly in the branches where review matters most.

**How it was fixed:** the `pull_request` trigger now has no branch filter, so every PR (stacked or not) runs typecheck, lint, tests, and build. The `push` trigger still filters to `main` so everyday pushes stay quiet. The leftover `--passWithNoTests` flag was also removed from the test step; the suite is real now, so an empty-suite accident should fail loudly instead of passing vacuously.

### 9.3 The daily audit can fail the run (resolves the muted audit in section 8)

**What was wrong:** the audit step in `.github/workflows/maintenance.yml` carried `continue-on-error: true`, so the one critical advisory it exists to surface could never fail the workflow or trigger a notification.

**Why it matters:** a check that cannot fail verifies nothing. It also hides regressions: if a new critical advisory lands in a dependency update, the daily run would stay green while the vulnerability shipped.

**How it was fixed:** `continue-on-error` was removed, so `npm audit --audit-level=critical` now fails the workflow when a critical advisory is present. High and moderate findings still do not fail the daily run (the threshold stays at critical), and no step prints environment variables; the workflow references only the specific inputs it needs. Expect this step to fail today until the `next` major upgrades from section 3 land; treat that red run as the standing reminder it was always meant to be.

### 9.4 The UI kit has production callers (resolves finding 5.5)

**What was wrong:** `Button`, `cn`, and `formatRelativeDate` were exercised only by tests, so the home page rendered none of them and a reviewer could reasonably call them scaffolding.

**Why it matters:** code without a caller is dead code from a user's perspective, and dead code misleads readers about what the app actually does.

**How it was fixed:** `src/app/page.tsx` keeps its hero section intact and adds a row rendering all three Button variants plus a "Project last updated ..." line produced by `formatRelativeDate`, so `cn`, `Button`, and the date helper all have production callers while the demo doubles as documentation of the component.

### 9.5 Button and Navbar accessibility polish (resolves findings 5.7 and part of 5.8)

**What was wrong:** `ButtonProps` accepted only `children`, `onClick`, `variant`, and `disabled`, so any other standard prop (`type`, `aria-label`, `className`, form handlers) was silently dropped. Button styled focus with `focus:` classes, which paint a ring on mouse clicks too. The Navbar had no accessible name, no keyboard focus style on links, and nothing marked the current page.

**Why it matters:** dropping unknown props breaks the contract callers expect from any HTML element wrapper: the first thing a reviewer tries is passing `type="submit"` or `aria-label`. `focus-visible:` restricts ring styling to keyboard focus, which is the intended behavior. An unlabeled `nav` is announced to screen readers as just "navigation", and keyboard users need visible focus to navigate safely. `aria-current="page"` tells assistive tech which link represents the current route.

**How it was fixed:** `src/types/index.ts` now defines `ButtonProps` as `ButtonHTMLAttributes<HTMLButtonElement>` plus the `variant` extension, and `src/components/ui/Button.tsx` spreads `{...rest}` onto the `<button>`, merges a caller-provided `className` through `cn`, defaults `type="button"`, and uses `focus-visible:` ring classes. `src/components/Navbar.tsx` became a client component using `usePathname` from `next/navigation`; the `<nav>` carries `aria-label="Main navigation"`, each link gets `focus-visible:ring-2` styling plus an active-route highlight, and the link matching the current pathname renders with `aria-current="page"`. The remaining step for Issue #1 is the visual check described in 5.8: run `npm run dev`, screenshot the bar, and close the issue referencing the fixing commit.

### 9.6 Component tests now exist (resolves the skill-stretch item in section 7)

**What was wrong:** the suite covered only pure functions (`formatRelativeDate`, `cn`), and `testMatch` excluded `.tsx` files, so no rendering assertion existed anywhere. A regression in the Navbar links would not have failed any test.

**Why it matters:** component tests with React Testing Library are the standard way React apps verify rendered output, and they catch exactly the class of bug this repo once had (links pointing at routes that did not exist).

**How it was fixed:** Jest's config now matches `**/*.test.tsx` as well as `.ts`, maps the `@/` alias to `src/`, lists `tsx` in `moduleFileExtensions`, and compiles TSX through ts-jest with `jsx: "react-jsx"` (the repo tsconfig keeps `jsx: preserve` for Next, which Jest cannot execute directly). New devDependencies: `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/dom`, and `jest-environment-jsdom`. `src/components/Navbar.test.tsx` runs in jsdom via a `@jest-environment` docblock, mocks `next/navigation`'s `usePathname` (Jest has no router context) to `/`, and asserts that the Navbar renders links with hrefs `/`, `/about`, and `/contact`, exposes the navigation under the accessible name "Main navigation", and marks only the Home link with `aria-current="page"`. The suite brought the total to 15 passing tests at this point; the Button suite added in the 2027-01-02 pass (9.10) brings the repo to 21, and `npx tsc --noEmit` typechecks every component test file along with the rest.

### 9.7 Typed Next config, with one honest limitation (updates finding 5.6)

**What was attempted:** the plan called for renaming `next.config.js` to a typed `next.config.ts` and removing `allowJs` from `tsconfig.json`.

**What stopped it:** Next.js 14 does not load TypeScript config files. In the installed `next@14.2.35`, `CONFIG_FILES` in `node_modules/next/dist/shared/lib/constants.js` lists only `next.config.js` and `next.config.mjs`, and the config loader throws "Configuring Next.js via 'next.config.ts' is not supported" when a `.ts` config is the only one present. Support for `next.config.ts` arrives with the Next 15 line. Removing `allowJs` also does not stick while a root-level `next.config.js` exists: `next lint` re-adds `allowJs: true` to `tsconfig.json` automatically on every run.

**How it was left:** `next.config.js` stays, JSDoc-typed via its existing `@type` annotation, and `tsconfig.json` keeps the Next-managed `allowJs: true`. Fold the rename into the planned `next@15` upgrade PR from section 3: that upgrade makes `next.config.ts` loadable, after which the `.js` file, the JSDoc annotation, and `allowJs` can all be removed in one commit verified by `npm run build`.

### 9.7a Dependabot now watches GitHub Actions

**What was wrong:** `.github/dependabot.yml` configured only the npm ecosystem, so pinned action versions (`actions/checkout@v4`, `actions/setup-node@v4`) never received update PRs.

**Why it matters:** workflow dependencies age just like package dependencies, and outdated action majors eventually lose runner support or gain deprecation warnings. Ecosystems are cheap to add.

**How it was fixed:** a second update set was added for `package-ecosystem: "github-actions"` at directory `/` on a weekly interval with the same `dependencies` label, so actions updates arrive alongside the npm ones in the weekly queue you already triage.

### 9.8 Documentation consolidated (resolves finding 5.9)

**What was wrong:** three overlapping review documents lived at the repo root (`CODE_REVIEW.md`, `REVIEW.md`, and the second-pass report), the README structure tree listed none of them, and `CODE_REVIEW.md` still reviewed a repository state that no longer exists.

**How it was fixed:** this section is the merged home of the second pass; the standalone copy was deleted. `CODE_REVIEW.md` is reduced to a short pointer to this file so old links keep resolving. The README structure tree now lists both review documents and the new component test, and its CI notes describe the unmuted audit step and the actions coverage from Dependabot. Going forward, append future passes as dated sections here instead of adding new root-level files. As of the 2027-01-02 pass, the README also links this report in prose from its CI/CD section (its structure tree already listed it), so a reader reaches the current report in one click.

### 9.9 Still open, deliberately

The critical `next` advisory and the dev-side glob/minimatch chains remain, by design: they clear only through the staged major upgrades in section 3 (`next@15`, then `next@16`, plus the ESLint 9 flat-config migration). The LICENSE and CONTRIBUTING.md suggestions in section 6 also remain open and unchanged. Until the major-upgrade PRs land, the daily maintenance run will fail on the audit step; that failure is the visible, honest signal replacing the previously silent one.

### 9.10 Follow-up pass (2027-01-02): review fixes landed, report accuracy restored

A behavioral review of this branch confirmed the five code-level fixes below; all five landed before this pass, and typecheck, lint, the full test suite, and the production build were rerun green afterwards. The same review then flagged that this report itself had drifted from the branch it describes, so this pass also corrects the report in place and records the verification numbers that justify each correction. (This section's header previously carried a misdated 2026-07-10 stamp that predated the report itself; it now carries the date of the current verification run.)

- The "last updated" line on the home page now renders a stable absolute date string ("Last updated December 22, 2026") instead of a relative string computed from a hardcoded `Date` at build time, which the static prerender froze into the build output. This supersedes the `formatRelativeDate` caller described in 9.4; the helper stays in `src/lib/utils.ts` with its unit tests as documented future use until a genuinely dynamic timestamp exists.
- The stale Jest setup header in `src/lib/utils.test.ts` was replaced with an accurate, short description of what the file tests and how to run the suite (`npm test`).
- `package.json` engines now also pins `"npm": ">=10"`, so the README's npm prerequisite claim is enforced rather than advisory.
- `src/components/ui/Button.test.tsx` adds React Testing Library coverage for the Button's default and non-default variant classes, `className` merging through `cn`, spreading of native props (`type`, `onClick`), and the `type="button"` default.
- `src/components/Navbar.test.tsx` parameterizes the mocked `usePathname` value and asserts the `aria-current="page"` behavior for `/about` as well as `/`, covering the non-home highlighting the client component exists to provide.

**Accuracy corrections folded into this pass (2027-01-02).** Each item below was verified against fresh command output before the edit:

- The snapshot tables in sections 1 and 9, and the counts in section 3, now read 21/21 tests across the three named suites and 11 audit vulnerabilities (2 moderate, 8 high, 1 critical), with `npm audit --audit-level=critical` exiting 1. The production-only audit row (1 high, 1 critical) was re-measured and is unchanged. Section 3's chain list also gained the dev-only `parse5` chain under the jsdom test stack, and its semver guidance now describes the caret ranges from 9.1 instead of the old whole-major pins.
- Section 4's daily-workflow paragraph and section 8's bullet previously described the removed `continue-on-error` audit flag and a `.ts`-only `testMatch`. Both now match the unmuted audit step (9.3) and the `.tsx`-inclusive Jest config (9.6), so the document gives a single answer to "does the daily audit fail the run?".
- Finding statuses in section 5 were aligned with the follow-up sections that resolve them (5.5, 5.7, and 5.9 resolved; 5.6 deferred to the Next 15 upgrade), and section 6's engines/ranges item is marked resolved per 9.1. Section 7 carries a status note for the same reason.
- The README now links this report in prose from its CI/CD section (its structure tree already listed it), closing the one-click gap, and `CODE_REVIEW.md`'s pointer references this latest pass.
- The standalone behavioral-review file that motivated these corrections (`REVIEW_TODAY.md`) was folded into this section and deleted, keeping exactly one standing report as 9.8 prescribes.

**Verification for this pass** (Node v24.24.0, npm 11.4.2):

| Check | Result |
|-------|--------|
| `npm ci` | exit 0, lockfile reproducible |
| `npm run typecheck` (`tsc --noEmit`) | exit 0, zero errors; test files are typechecked |
| `npm run lint` (`next lint`) | exit 0, "No ESLint warnings or errors" |
| `npm test` (Jest) | exit 0, 21/21 tests across the three suites |
| `npm run build` | exit 0; routes `/`, `/_not-found`, `/about`, `/contact`, all static |
| `npm audit --audit-level=critical` | exit 1: 11 vulnerabilities (2 moderate, 8 high, 1 critical); the critical is the `next 14.2.35` chain including bundled `postcss`, and the only suggested fix is the breaking `next@16.5.3` |

**Roadmap carried forward from the 2027-01-02 behavioral review** (deliberately out of scope for this documentation-only pass):

- Execute the staged `next` upgrades from section 3 one major per PR (`npm install next@15 eslint-config-next@15`, then `next@16` with `eslint-config-next@16`), and fold two adjacent migrations into the Next 15 PR rather than discovering them later: the ESLint 9 flat-config migration (`eslint.config.mjs`, closing the ESLint 8 end-of-life item) and the `next.config.ts` rename from 9.7, which Next 15 makes loadable. Optional hardening while touching the workflows: pin `actions/checkout` and `actions/setup-node` by commit SHA with the tag in a comment; Dependabot's actions ecosystem keeps those pins current.
- The daily maintenance workflow is latent until merge: GitHub Actions runs `schedule` triggers against the default branch, and `main` currently contains no `.github` directory at all. Use `workflow_dispatch` from the Actions tab to prove the pipeline on this branch before merge, and expect the first post-merge daily run to fail on the audit step by design; that red run is the standing reminder this report intends, and one more reason to land the merge order in section 7.
- Next tests to write: per-page server-component render assertions (heading text present) for `/`, `/about`, and `/contact`, plus the root layout metadata; when interaction coverage grows beyond a single click, prefer `@testing-library/user-event` over `fireEvent`, since it drives closer-to-real browser event sequences.

Nothing in 9.9 changed: the staged major upgrades, the `next.config.js` rename (9.7), and the LICENSE/CONTRIBUTING.md additions remain the deliberate open follow-ups, alongside the roadmap items recorded above.

