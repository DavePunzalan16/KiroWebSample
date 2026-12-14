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
| `npm test` | Run the test suite |

## Project Structure

```
KiroWebSample/
├── .github/
│   ├── workflows/
│   │   └── ci.yml              # GitHub Actions CI pipeline
│   └── dependabot.yml          # Automated dependency updates
├── src/
│   ├── app/
│   │   ├── layout.tsx          # Root layout (wraps every page)
│   │   ├── page.tsx            # Home page (/)
│   │   └── globals.css         # Global styles and Tailwind directives
│   ├── components/
│   │   └── Navbar.tsx          # Navigation bar component
│   ├── lib/
│   │   └── utils.ts            # Utility functions (formatRelativeDate, cn)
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

## Contributing

Pull requests are welcome. For major changes, please open an issue first to discuss what you would like to change.
