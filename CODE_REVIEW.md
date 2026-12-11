# Code Review Report: KiroWebSample

> **Reviewed by:** Kiro Agent
> **Date:** 2025-07-14
> **Repository:** [DavePunzalan16/KiroWebSample](https://github.com/DavePunzalan16/KiroWebSample)
> **Tone:** Encouraging, beginner-friendly, and growth-oriented. Every recommendation here is framed to help you grow as a software engineer and strengthen your portfolio for internships and full-time roles.

---

## Table of Contents

1. [🔍 Current Repository State](#-current-repository-state)
2. [🚀 Recommended Project Setup (Next.js + TypeScript)](#-recommended-project-setup-nextjs--typescript)
3. [📁 Recommended Project Structure](#-recommended-project-structure)
4. [🔷 TypeScript Best Practices](#-typescript-best-practices)
5. [⚛️ React / Next.js Conventions](#️-react--nextjs-conventions)
6. [🧭 Navigation Bar Alignment (Addresses Issue #1)](#-navigation-bar-alignment-addresses-issue-1)
7. [🎨 Styling Recommendations](#-styling-recommendations)
8. [🤖 GitHub Actions CI/CD Setup](#-github-actions-cicd-setup)
9. [🔒 Dependency Management and Security](#-dependency-management-and-security)
10. [📝 Documentation Best Practices](#-documentation-best-practices)
11. [🧪 Testing Recommendations](#-testing-recommendations)
12. [✅ Summary Action Items](#-summary-action-items)

---

## 🔍 Current Repository State

### What Was Found

The repository is currently **empty**. There are no source files, no commits (beyond this setup), no CI/CD pipelines, no `package.json`, no components, and no tests. The only signal of intent is an open issue:

- **Issue #1** ("kiro"): "Fix alignment on the navigation bar"

### Why This Matters

Your GitHub profile is a living portfolio. When a recruiter or hiring manager clicks your repo link, the first thing they see is the README and the commit history. An empty or sparse repository signals that a project was started but abandoned, which can hurt your first impression.

The good news: you have an open issue, which shows you are tracking your own work. That is a great habit. Now the goal is to fill this repo with intentional, well-structured code that demonstrates your skills.

**The most important first step is to initialize the project properly.** Everything else builds on that foundation.

---

## 🚀 Recommended Project Setup (Next.js + TypeScript)

### Why Next.js + TypeScript?

Next.js is one of the most in-demand frameworks in the React ecosystem. Companies like Vercel, Shopify, and thousands of startups use it in production. TypeScript is now the standard language for professional React development. Knowing both together will make your resume stand out.

### Bootstrap Command

Run this single command inside your empty project directory to scaffold the entire project:

```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"
```

**What each flag does:**

| Flag | What it does |
|------|--------------|
| `.` | Installs in the current directory |
| `--typescript` | Sets up TypeScript configuration |
| `--tailwind` | Adds Tailwind CSS for styling |
| `--eslint` | Configures ESLint for code quality |
| `--app` | Uses the App Router (the modern Next.js approach) |
| `--src-dir` | Puts your code inside a `src/` folder for cleaner organization |
| `--import-alias "@/*"` | Lets you import files as `@/components/Navbar` instead of `../../components/Navbar` |

### After Bootstrapping

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. You should see the default Next.js welcome page. That is your starting point.

### Why This Matters for Internships

Knowing how to bootstrap a production-ready project from scratch is a skill that interviewers ask about directly. Being able to say "I set up my project with TypeScript, Tailwind, ESLint, and the App Router" tells them you understand the modern toolchain.

---

## 📁 Recommended Project Structure

After running `create-next-app`, your project should look like this:

```
KiroWebSample/
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI pipeline
├── public/
│   └── favicon.ico             # Static assets (images, fonts, icons)
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout (wraps every page)
│   │   ├── page.tsx            # Home page (/)
│   │   ├── about/
│   │   │   └── page.tsx        # About page (/about)
│   │   └── globals.css         # Global styles
│   ├── components/
│   │   ├── Navbar.tsx          # Navigation bar component
│   │   ├── Footer.tsx          # Footer component
│   │   └── ui/                 # Reusable UI primitives (Button, Card, etc.)
│   ├── hooks/
│   │   └── useWindowSize.ts    # Custom React hooks
│   ├── lib/
│   │   └── utils.ts            # Helper functions and utilities
│   └── types/
│       └── index.ts            # Shared TypeScript types and interfaces
├── .eslintrc.json              # ESLint config
├── .gitignore                  # Files to exclude from git
├── next.config.ts              # Next.js configuration
├── package.json                # Dependencies and scripts
├── postcss.config.mjs          # PostCSS config (for Tailwind)
├── tailwind.config.ts          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
└── README.md                   # Project documentation
```

### Why Structure Matters

In a team environment, consistent folder structure lets any developer open the project and immediately know where to find things. Reviewers during code interviews will look at your structure to judge how you think about organization.

The key principle: **group by feature or by type, but be consistent.** The structure above groups by type (components, hooks, lib, types), which works well for small-to-medium projects.

---

## 🔷 TypeScript Best Practices

### 1. Always Type Component Props with Interfaces

**Wrong (no types):**
```tsx
// Hard to understand what props this component expects
export default function UserCard({ name, age, isAdmin }) {
  return <div>{name}</div>;
}
```

**Right (typed with interface):**
```tsx
interface UserCardProps {
  name: string;
  age: number;
  isAdmin: boolean;
}

export default function UserCard({ name, age, isAdmin }: UserCardProps) {
  return (
    <div>
      <p>{name}</p>
      {isAdmin && <span>Admin</span>}
    </div>
  );
}
```

Typed props make your code self-documenting. When a teammate uses your component, their editor shows exactly what it needs.

### 2. Avoid the `any` Type

`any` turns off TypeScript's type checking entirely and defeats the purpose of using TypeScript.

**Wrong:**
```ts
function fetchUser(id: any): any {
  // TypeScript cannot help you here
}
```

**Right:**
```ts
interface User {
  id: number;
  name: string;
  email: string;
}

async function fetchUser(id: number): Promise<User> {
  const response = await fetch(`/api/users/${id}`);
  return response.json() as User;
}
```

> **Important note:** `response.json()` returns `any` at runtime, so `as User` is a type assertion, not a validation. TypeScript will accept it, but if the API returns a different shape your code will not catch the mismatch until something breaks at runtime. This is fine for small personal projects, but in production you should validate the response with a library like [Zod](https://zod.dev/). Here is what that looks like:
>
> ```ts
> import { z } from "zod";
>
> const UserSchema = z.object({
>   id: z.number(),
>   name: z.string(),
>   email: z.string(),
> });
>
> type User = z.infer<typeof UserSchema>;
>
> async function fetchUser(id: number): Promise<User> {
>   const response = await fetch(`/api/users/${id}`);
>   const data = await response.json();
>   return UserSchema.parse(data); // throws if the shape does not match
> }
> ```
>
> Zod gives you a real runtime safety check, not just a compile-time label. For now, using `as User` is acceptable while you are learning. Just know that it is a shortcut, not a guarantee.

If you genuinely do not know a type yet, use `unknown` and narrow it down before using it. That forces you to handle edge cases.

### 3. Use Type Inference Where Appropriate

TypeScript is smart. You do not need to annotate everything.

```ts
// No need to annotate - TypeScript infers this is string[]
const names = ["Alice", "Bob", "Charlie"];

// No need to annotate - TypeScript infers this is number
const total = names.length;
```

Annotate when the inferred type is wrong or unclear. Skip annotations when the type is obvious.

### 4. Use Union Types for Limited String Values

**Wrong:**
```ts
function setTheme(theme: string) {
  // theme could be anything - "banana", "LIGHT", "dark-mode"
}
```

**Right:**
```ts
type Theme = "light" | "dark" | "system";

function setTheme(theme: Theme) {
  // TypeScript will catch typos at compile time
}
```

This technique is used constantly in professional codebases. It acts like a lightweight enum.

### Why TypeScript Matters for Internship Applications

TypeScript is on the requirements list for most frontend and full-stack internship postings. Even a junior developer who writes well-typed code earns more trust from their team and catches bugs before they reach production.

---

## ⚛️ React / Next.js Conventions

### 1. Use Functional Components

Avoid class components. The React team has moved fully to functional components with hooks.

**Old (class component, avoid):**
```tsx
class Counter extends React.Component {
  state = { count: 0 };
  render() {
    return <button onClick={() => this.setState({ count: this.state.count + 1 })}>
      {this.state.count}
    </button>;
  }
}
```

**Modern (functional component):**
```tsx
import { useState } from "react";

export default function Counter() {
  const [count, setCount] = useState(0);
  return (
    <button onClick={() => setCount(count + 1)}>
      {count}
    </button>
  );
}
```

### 2. Keep Pages Thin

Pages should focus on layout and data fetching. Move business logic into custom hooks or utility functions.

**Too much in the page:**
```tsx
// src/app/users/page.tsx - doing too much
export default function UsersPage() {
  const [users, setUsers] = useState([]);
  
  useEffect(() => {
    fetch("/api/users")
      .then(r => r.json())
      .then(data => {
        const sorted = data.sort((a, b) => a.name.localeCompare(b.name));
        const filtered = sorted.filter(u => u.isActive);
        setUsers(filtered);
      });
  }, []);
  
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

**Better (logic in a custom hook):**
```tsx
// src/hooks/useUsers.ts
// NOTE: This example is intentionally simplified to illustrate the concept
// of moving logic out of your page component. For a production app, consider
// using TanStack Query (https://tanstack.com/query) or SWR (https://swr.vercel.app/)
// instead - they handle all of these concerns for you out of the box.
export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  
  useEffect(() => {
    // AbortController lets us cancel the fetch if the component unmounts
    // before the request finishes, preventing a "state update on unmounted
    // component" warning.
    const controller = new AbortController();
    
    fetch("/api/users", { signal: controller.signal })
      .then(r => {
        if (!r.ok) throw new Error(`Request failed: ${r.status}`);
        return r.json();
      })
      .then((data: User[]) => {
        setUsers(data.filter(u => u.isActive).sort((a, b) => a.name.localeCompare(b.name)));
      })
      .catch(err => {
        // AbortError is expected when the component unmounts; ignore it
        if (err.name !== "AbortError") setError(err);
      })
      .finally(() => setLoading(false));
    
    // Return a cleanup function that aborts the fetch on unmount
    return () => controller.abort();
  }, []);
  
  return { users, loading, error };
}

// src/app/users/page.tsx - clean and readable
import { useUsers } from "@/hooks/useUsers";

export default function UsersPage() {
  const { users, loading, error } = useUsers();
  if (loading) return <p>Loading...</p>;
  if (error) return <p>Something went wrong: {error.message}</p>;
  return <ul>{users.map(u => <li key={u.id}>{u.name}</li>)}</ul>;
}
```

> **App Router tip:** If you are building with the Next.js App Router, you generally do not need `useEffect` for fetching the initial data a page displays. The next section shows how `async` server components can fetch data directly on the server, which is simpler and faster. Use `useEffect` for fetches that happen in response to user actions (for example, loading search results as the user types), not for data you need when the page first loads.

### 3. Server Components vs. Client Components

The Next.js App Router introduces a distinction between server and client components.

- **Server Components** (default): Run on the server, cannot use `useState`, `useEffect`, or browser APIs. Great for fetching data.
- **Client Components**: Add `"use client"` at the top. Required for interactivity, event handlers, and hooks.

```tsx
// src/app/page.tsx - Server Component (no "use client")
// This runs on the server and can directly fetch data
export default async function HomePage() {
  const data = await fetch("https://api.example.com/data").then(r => r.json());
  return <main>{data.title}</main>;
}
```

```tsx
// src/components/SearchBar.tsx - Client Component
"use client";

import { useState } from "react";

export default function SearchBar() {
  const [query, setQuery] = useState("");
  return (
    <input
      value={query}
      onChange={(e) => setQuery(e.target.value)}
      placeholder="Search..."
    />
  );
}
```

A good rule: start with a server component, add `"use client"` only when you need interactivity.

### 4. Use `next/image` for Images

The built-in `Image` component optimizes images automatically (resizing, lazy loading, format conversion).

```tsx
import Image from "next/image";

export default function Avatar() {
  return (
    <Image
      src="/avatar.png"
      alt="User avatar"
      width={64}
      height={64}
      className="rounded-full"
    />
  );
}
```

### 5. Use `next/link` for Navigation

The built-in `Link` component enables client-side navigation without full page reloads.

```tsx
import Link from "next/link";

export default function Nav() {
  return (
    <nav>
      <Link href="/">Home</Link>
      <Link href="/about">About</Link>
    </nav>
  );
}
```

---

## 🧭 Navigation Bar Alignment (Addresses Issue #1)

### Understanding the Issue

Issue #1 asks to fix alignment on the navigation bar. Before you can fix alignment, you need a navigation bar to exist. Here is a complete, properly aligned navbar using Tailwind CSS flexbox that you can drop directly into your project.

### Complete Navbar Component

Create this file at `src/components/Navbar.tsx`:

```tsx
// src/components/Navbar.tsx
import Link from "next/link";

export default function Navbar() {
  return (
    <nav className="flex items-center justify-between px-6 py-4 bg-white shadow-sm">
      {/* Left side: brand/logo */}
      <Link href="/" className="text-xl font-bold text-gray-900 hover:text-blue-600 transition-colors">
        KiroWebSample
      </Link>

      {/* Right side: navigation links */}
      <ul className="flex items-center gap-6 list-none">
        <li>
          <Link href="/" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
            Home
          </Link>
        </li>
        <li>
          <Link href="/about" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
            About
          </Link>
        </li>
        <li>
          <Link href="/contact" className="text-gray-600 hover:text-blue-600 transition-colors font-medium">
            Contact
          </Link>
        </li>
      </ul>
    </nav>
  );
}
```

### What Each Tailwind Class Does

| Class | What it does |
|-------|--------------|
| `flex` | Makes the `nav` a flex container, putting children side by side |
| `items-center` | Vertically centers children (the brand and the link list) |
| `justify-between` | Pushes the brand to the left and the links to the right |
| `px-6` | Adds horizontal padding (24px on each side) |
| `py-4` | Adds vertical padding (16px on each side) |
| `bg-white` | Sets a white background |
| `shadow-sm` | Adds a subtle drop shadow to separate the nav from the page |
| `gap-6` | Puts 24px of space between each nav link |
| `transition-colors` | Smoothly animates color changes on hover |

### Add It to the Layout

Open `src/app/layout.tsx` and add your Navbar component:

```tsx
// src/app/layout.tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import Navbar from "@/components/Navbar";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "KiroWebSample",
  description: "A sample web application",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
```

By adding `Navbar` to the root layout, it appears on every page automatically. This is one of the most powerful features of the Next.js App Router.

### Why Flexbox for Navigation?

Flexbox is the go-to CSS layout model for navbars because it makes alignment trivial. The combination of `flex`, `items-center`, and `justify-between` solves the classic problem of "logo on the left, links on the right, everything vertically centered" in three class names. No floats, no absolute positioning, no hacks.

---

## 🎨 Styling Recommendations

### Use Tailwind CSS Utility Classes Consistently

Tailwind CSS is a utility-first framework where you apply small, single-purpose classes directly in your markup. It is fast, consistent, and pairs perfectly with component-based React.

**Benefits:**
- No context switching between HTML and CSS files
- Design constraints built in (a consistent spacing scale, color palette, etc.)
- Unused CSS is automatically purged in production

### Avoid Inline Styles

**Wrong:**
```tsx
<div style={{ display: "flex", alignItems: "center", padding: "16px" }}>
```

**Right:**
```tsx
<div className="flex items-center p-4">
```

Inline styles are harder to read, cannot be overridden with breakpoints, and do not benefit from Tailwind's purging.

### Extract Repeated Patterns into Components

If you find yourself copying the same set of classes more than twice, create a component for it.

```tsx
// src/components/ui/Button.tsx
interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "primary" | "secondary";
}

export default function Button({ children, onClick, variant = "primary" }: ButtonProps) {
  const base = "px-4 py-2 rounded-md font-medium transition-colors focus:outline-none focus:ring-2";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200 focus:ring-gray-400",
  };
  
  return (
    <button onClick={onClick} className={`${base} ${variants[variant]}`}>
      {children}
    </button>
  );
}
```

### CSS Modules as an Alternative

If you prefer writing CSS but still want scoped styles, CSS Modules work well alongside Tailwind:

```css
/* src/components/HeroSection.module.css */
.hero {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  min-height: 100vh;
}
```

```tsx
import styles from "./HeroSection.module.css";

export default function HeroSection() {
  return <section className={styles.hero}>...</section>;
}
```

---

## 🤖 GitHub Actions CI/CD Setup

### What Is CI/CD and Why Does It Matter?

CI (Continuous Integration) automatically runs your tests, linter, and build on every pull request. CD (Continuous Deployment) automatically deploys your app when you merge to main.

Having CI/CD shows employers that you understand professional software development workflows. It catches bugs before they reach production and builds trust in every change you make.

### Create the Workflow File

Create this file at `.github/workflows/ci.yml`:

```yaml
# .github/workflows/ci.yml
name: CI

on:
  push:
    branches:
      - main
  pull_request:
    branches:
      - main

jobs:
  build-and-test:
    name: Build and Test
    runs-on: ubuntu-latest

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Node.js
        uses: actions/setup-node@v4
        with:
          node-version: "20"
          cache: "npm"

      - name: Install dependencies
        run: npm ci

      - name: Type check
        run: npx tsc --noEmit

      - name: Lint
        run: npm run lint

      - name: Run tests
        run: npm test -- --passWithNoTests

      - name: Build
        run: npm run build
```

### What Each Step Does

| Step | Why it matters |
|------|---------------|
| `actions/checkout@v4` | Clones your repo into the CI runner |
| `actions/setup-node@v4` | Installs the correct Node.js version |
| `npm ci` | Installs exact dependency versions from the lockfile (more reliable than `npm install`) |
| `npx tsc --noEmit` | Runs the TypeScript compiler to catch type errors without producing output files |
| `npm run lint` | Runs ESLint to catch code quality issues |
| `npm test -- --passWithNoTests` | Runs your test suite; passes even if no test files exist yet |
| `npm run build` | Confirms the production build succeeds |

> **A note on `npx tsc --noEmit` and the App Router:** The Next.js App Router generates some type definitions for route segments and page params into a `.next/types/` folder during `next build` or `next dev`. If those generated files do not exist yet (for example, on a fresh CI runner that has not run `npm run build` first), `npx tsc --noEmit` can produce errors on valid code. The safest approach is to let the `npm run build` step at the end of the workflow serve as your type check, since Next.js already runs the TypeScript compiler internally as part of the build. Keep the separate `npx tsc --noEmit` step if you want early feedback on type errors, but be aware that it may need to run after `npm run build` has generated those types at least once.

### Why Employers Look for This

A passing CI badge on your repository tells a hiring manager that your code is in a known-good state. It signals that you understand quality control and do not merge broken code. Many internship postings explicitly list "experience with CI/CD" as a desired skill.

---

## 🔒 Dependency Management and Security

### Always Run `npm audit`

After installing any new package, run:

```bash
npm audit
```

This checks your dependencies against a database of known vulnerabilities. If vulnerabilities are found, run:

```bash
npm audit fix
```

For serious vulnerabilities (high or critical severity), research whether you need to update or replace the package.

### Use `npm ci` in CI Environments

`npm install` can silently update packages. `npm ci` installs the exact versions from `package-lock.json`, making builds reproducible and catching cases where someone forgot to commit the lockfile.

Always commit your `package-lock.json`. Never add it to `.gitignore`.

### Set Up Dependabot

Dependabot is a free GitHub service that automatically opens pull requests when your dependencies have available updates or security fixes. Setting it up takes less than a minute.

Create this file at `.github/dependabot.yml`:

```yaml
# .github/dependabot.yml
version: 2
updates:
  - package-ecosystem: "npm"
    directory: "/"
    schedule:
      interval: "weekly"
    labels:
      - "dependencies"
    groups:
      dev-dependencies:
        dependency-type: "development"
```

This tells Dependabot to check your npm packages once a week and open grouped PRs for updates. Your CI pipeline will run against these PRs automatically.

### Why Security Matters Professionally

Security vulnerabilities in dependencies are a real-world risk. The npm ecosystem has seen supply chain attacks where popular packages were compromised. Demonstrating that you use `npm audit` and Dependabot shows employers that you take security seriously, even as a junior developer.

---

## 📝 Documentation Best Practices

### README.md Template

Your README is the front page of your project. Here is a template to follow:

```markdown
# Project Name

> One-sentence description of what this project does.

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Testing:** Jest + React Testing Library

## Getting Started

### Prerequisites

- Node.js 20+
- npm 10+

### Installation

```bash
git clone https://github.com/DavePunzalan16/KiroWebSample.git
cd KiroWebSample
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm test` | Run the test suite |

## Project Structure

(reference the structure section above)

## Contributing

Pull requests are welcome. For major changes, please open an issue first.
```

### JSDoc Comments for Complex Functions

Add JSDoc comments to functions that are not immediately obvious:

```ts
/**
 * Formats a date into a human-readable string relative to now.
 * 
 * @param date - The date to format
 * @returns A string like "2 days ago" or "just now"
 * 
 * @example
 * formatRelativeDate(new Date(Date.now() - 86400000)) // "1 day ago"
 */
export function formatRelativeDate(date: Date): string {
  const diff = Date.now() - date.getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "just now";
  if (days === 1) return "1 day ago";
  return `${days} days ago`;
}
```

### Storybook (Optional but Impressive)

Storybook lets you build and document UI components in isolation. It is used extensively in professional frontend teams. If you want to stand out, adding Storybook to your project demonstrates awareness of real-world tooling.

---

## 🧪 Testing Recommendations

### Unit Tests with Jest + React Testing Library

React Testing Library encourages you to test your components the way a user would interact with them, rather than testing implementation details.

**Install:**
```bash
npm install --save-dev jest jest-environment-jsdom @testing-library/react @testing-library/jest-dom
```

**Example test for the Navbar component:**

```tsx
// src/components/Navbar.test.tsx
import { render, screen } from "@testing-library/react";
import Navbar from "./Navbar";

describe("Navbar", () => {
  it("renders the brand name", () => {
    render(<Navbar />);
    expect(screen.getByText("KiroWebSample")).toBeInTheDocument();
  });

  it("renders navigation links", () => {
    render(<Navbar />);
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "About" })).toBeInTheDocument();
  });

  it("links point to the correct hrefs", () => {
    render(<Navbar />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute("href", "/about");
  });
});
```

### End-to-End Tests with Playwright

Playwright tests your whole application from the user's perspective, running in a real browser.

**Install:**
```bash
npm install --save-dev @playwright/test
npx playwright install
```

**Example E2E test:**

```ts
// tests/navbar.spec.ts
import { test, expect } from "@playwright/test";

test("navbar is visible on the home page", async ({ page }) => {
  await page.goto("http://localhost:3000");
  await expect(page.getByRole("navigation")).toBeVisible();
  await expect(page.getByText("KiroWebSample")).toBeVisible();
});

test("clicking About navigates to the about page", async ({ page }) => {
  await page.goto("http://localhost:3000");
  await page.getByRole("link", { name: "About" }).click();
  await expect(page).toHaveURL("/about");
});
```

### Why Tests Matter Professionally

Tests are what allow you to refactor code with confidence. They are what allow a team to merge changes without fear. Many internships expect at least basic testing knowledge. Even a small test suite shows maturity as a developer.

---

## ✅ Summary Action Items

Here is a prioritized checklist to prepare your project for internship applications. Work through these in order.

**To prepare your project for internship applications, complete these in priority order:**

1. **[Critical] Bootstrap the project** (see [Recommended Project Setup](#-recommended-project-setup-nextjs--typescript))
   - Run `npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*"`
   - Push the initial generated code to `main`

2. **[Critical] Create the Navbar component** (see [Navigation Bar Alignment](#-navigation-bar-alignment-addresses-issue-1))
   - Create `src/components/Navbar.tsx` with the flexbox example above
   - Add it to `src/app/layout.tsx`
   - Close Issue #1 once the component looks correct

3. **[Critical] Set up GitHub Actions CI** (see [GitHub Actions CI/CD Setup](#-github-actions-cicd-setup))
   - Create `.github/workflows/ci.yml`
   - Verify the pipeline passes on your first push

4. **[High] Add TypeScript types to all components** (see [TypeScript Best Practices](#-typescript-best-practices))
   - Define interfaces for every component's props
   - Remove any `any` types

5. **[High] Write your README.md** (see [Documentation Best Practices](#-documentation-best-practices))
   - Use the template above
   - Include a screenshot once the UI is built

6. **[High] Set up Dependabot** (see [Dependency Management and Security](#-dependency-management-and-security))
   - Create `.github/dependabot.yml`
   - This takes 2 minutes and immediately improves your security posture

7. **[Medium] Add unit tests for your components** (see [Testing Recommendations](#-testing-recommendations))
   - Start with a test for `Navbar.tsx`
   - Aim for coverage on any component with logic

8. **[Medium] Run `npm audit` after every install** (see [Dependency Management and Security](#-dependency-management-and-security))
   - Fix any high or critical vulnerabilities before merging

9. **[Medium] Review React/Next.js conventions** (see [React / Next.js Conventions](#️-react--nextjs-conventions))
   - Ensure pages stay thin and delegate logic to hooks
   - Use `"use client"` only where truly needed

10. **[Low] Extract repeated Tailwind class patterns into components** (see [Styling Recommendations](#-styling-recommendations))
    - Create a `Button` component, `Card` component, etc.
    - This shows you understand the DRY (Don't Repeat Yourself) principle

11. **[Low] Add JSDoc comments to complex utility functions** (see [Documentation Best Practices](#-documentation-best-practices))
    - Start with functions in `src/lib/utils.ts`

12. **[Low] Add E2E tests with Playwright** (see [Testing Recommendations](#-testing-recommendations))
    - Even 2-3 smoke tests for critical user flows is impressive

---

> **A final note:** Every professional codebase started exactly where yours is now - empty. What separates developers who get hired from those who don't is the habit of making intentional, well-structured improvements consistently over time. You already have an open issue, which means you are thinking about your project. Keep that momentum going. Good luck!
