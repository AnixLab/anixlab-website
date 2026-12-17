# AGENTS.md - AnixLab Website Repository Guidelines

Welcome to the **AnixLab Website** codebase (`anixlab.in`). This document outlines repository structure, tech stack, authentication models, coding standards, and commands for AI agents and human contributors.

For detailed domain documentation, refer to the modular guides in [.agents/](file:///D:/Projects/AnixLab/anixlab-website/.agents/):
- [.agents/architecture.md](file:///D:/Projects/AnixLab/anixlab-website/.agents/architecture.md): Application structure, layout patterns, and data flow.
- [.agents/auth.md](file:///D:/Projects/AnixLab/anixlab-website/.agents/auth.md): Authentication implementation via `@anixlab/auth` SDK and single-cookie SSO.
- [.agents/conventions.md](file:///D:/Projects/AnixLab/anixlab-website/.agents/conventions.md): Code style, linting, formatting, and commit standards.

---

## 1. Repository Overview

`anixlab-website` is the official corporate landing page and ecosystem portal:

- **Framework**: Next.js 16 App Router on Port 3020.
- **Core Purpose**: Showcase AnixLab platforms, provide unified sign-in navigation, and direct users to specialized services.
- **Authentication**: Managed via `@anixlab/auth@1.0.0` with shared `.anixlab.in` cookie SSO (`anix.session_token` / `__Secure-anix.session_token`).

---

## 2. Technology Stack

| Layer | Technology |
|---|---|
| Package Manager | pnpm v12 |
| Web Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript 5.9 |
| Styling | Tailwind CSS v4 |
| Authentication | `@anixlab/auth@1.0.4` (Better Auth client via `@anixlab/auth/client` + `.anixlab.in` SSO) |

---

## 3. Essential Commands

```bash
# Development server (Port 3020)
pnpm dev

# Typecheck
pnpm typecheck

# Lint
pnpm lint

# Production build
pnpm build
```

---

## 4. Key Rules for Agents

1. **Authentication**: Do NOT implement custom JWE decryption. Use `getSdkSession()` from `@anixlab/auth/server` for RSC/API routes and `useSession()` from `@anixlab/auth/client` for UI components.
2. **Environment Variables**: Follow the compact single-line category format in `.env.example` and `.env.local`.
3. **Verification**: Always run `pnpm typecheck` and `pnpm lint` before submitting or committing code.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
