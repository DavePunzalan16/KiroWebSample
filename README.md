# KiroWebSample

> A sample Next.js + TypeScript web application demonstrating modern React conventions, Tailwind CSS styling, and professional project structure.

## Tech Stack

| Technology | Purpose |
|-----------|---------|
| **Next.js 14** (App Router) | React framework for server-side rendering and routing |
| **TypeScript** | Type-safe JavaScript for catching bugs at compile time |
| **Tailwind CSS** | Utility-first CSS framework for rapid, consistent styling |
| **ESLint** | Code quality and style enforcement |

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
| `npm run typecheck` | Run the TypeScript type checker (`tsc --noEmit`) |
| `npm test` | Run the Jest unit tests (`src/lib/utils.test.ts`) |

## Project Structure

```
KiroWebSample/
├── .github/
│   ├── workflows/
│   │   ├── ci.yml              # GitHub Actions CI pipeline
│   │   └── maintenance.yml     # Daily scheduled health check workflow
│   └── dependabot.yml          # Automated dependency updates
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout (wraps every page)
│   │   ├── page.tsx            # Home page (/)
│   │   ├── about/page.tsx      # About page (/about)
│   │   ├── contact/page.tsx    # Contact page (/contact)
│   │   └── globals.css         # Global styles and Tailwind directives
│   ├── components/
│   │   ├── Navbar.tsx          # Navigation bar component
│   │   └── ui/
│   │       └── Button.tsx      # Reusable button component
│   ├── lib/
│   │   ├── utils.ts            # Utility functions (formatRelativeDate, cn)
│   │   └── utils.test.ts       # Jest unit tests for utils.ts
│   └── types/
│       └── index.ts            # Shared TypeScript interfaces
├── .eslintrc.json              # ESLint configuration
├── .gitignore                  # Git ignore rules
├── next.config.js              # Next.js configuration
├── package.json                # Dependencies and scripts
├── postcss.config.mjs          # PostCSS configuration for Tailwind
├── tailwind.config.ts          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
└── README.md                   # This file
```

## CI/CD

This project uses GitHub Actions for continuous integration. On every push and pull request to `main`, the pipeline:

1. Installs dependencies with `npm ci`
2. Runs the TypeScript type checker
3. Runs ESLint
4. Runs the test suite
5. Builds the production bundle

[Dependabot](https://docs.github.com/en/code-security/dependabot) is configured to automatically open pull requests for weekly dependency updates.

In addition, [.github/workflows/maintenance.yml](.github/workflows/maintenance.yml) runs daily at 06:00 UTC (and on demand via workflow dispatch). It installs dependencies, reports critical security advisories via `npm audit`, and reruns typecheck, lint, tests, and the production build, so repository health problems surface as a failing workflow instead of going unnoticed.

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
