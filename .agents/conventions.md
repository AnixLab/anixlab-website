# Coding Conventions & Standards

## TypeScript & Linting Standards

- **Strict Type Checking**: Must pass `pnpm typecheck` with 0 errors.
- **Nullish Coalescing**: Prefer `??` over `||` when defining fallbacks for optional strings or flags.
- **ESLint**: Run `pnpm lint` before submitting code.

## Environment Variables

- Follow the compact format with single-line category comments.
- Do NOT add legacy `AUTH_SECRET` or `SESSION_SECRET` variables.

## Component Structure

- Place reusable layout widgets in `src/components/`.
- Ensure components supporting interactivity include `"use client"`.
