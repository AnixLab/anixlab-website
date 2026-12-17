# AnixLab Website (`anixlab.in`)

<p align="center">
  <b>🌐 Official corporate landing page, platform overview, and service gateway for the AnixLab ecosystem.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Framework-Next.js%2016-black?style=flat-square" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/Package%20Manager-pnpm%20v12-orange?style=flat-square" alt="pnpm" />
  <img src="https://img.shields.io/badge/Language-TypeScript%205.9-blue?style=flat-square" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Auth-@anixlab/auth%20v1.0.0-emerald?style=flat-square" alt="Auth" />
  <img src="https://img.shields.io/badge/Styling-Tailwind%20CSS%20v4-38bdf8?style=flat-square" alt="Tailwind CSS v4" />
</p>

---

## 🌟 Overview

**AnixLab Website** is the central public portal and corporate homepage for AnixLab (`anixlab.in`). Built with **Next.js 16 (App Router with Turbopack)** and **Tailwind CSS v4**, it showcases the organization's products, developer tools, open-source initiatives, and ecosystem documentation.

### Features & Capabilities

- **🚀 Ecosystem Showcase**: Interactive showcase of AnixLab platforms (AnixAuth, AnixAmp, AniPic, Anix Tool Kit, Accounts).
- **🔐 Unified SSO**: Built-in authentication powered by `@anixlab/auth@1.0.0` with root domain cookie SSO (`anix.session_token` / `__Secure-anix.session_token`) across `*.anixlab.in`.
- **⚡ Modern Performance**: Server Components (RSC), Turbopack compilation, responsive layouts, and smooth animations.
- **🎨 Theme Customization**: Dynamic dark/light theme switching with stored preferences.

---

## 📁 Repository Structure

```
anixlab-website/
├── src/
│   ├── app/                   # Next.js 16 App Router (pages, layout, API routes)
│   │   ├── api/auth/          # Auth callback and session handling
│   │   ├── setting/           # User preference settings page
│   │   ├── layout.tsx         # Root layout with providers & nav
│   │   └── page.tsx           # Homepage hero and product showcase
│   ├── auth/                  # Client and server authentication helpers
│   ├── components/            # UI components (navbar, footer, hero, cards)
│   ├── head/                  # SEO metadata, OpenGraph tags, JSON-LD schema
│   ├── lib/                   # Utility functions and validation
│   ├── providers/             # Global context providers (Theme, Toast)
│   ├── styles/                # Tailwind CSS v4 styling
│   └── utils/                 # Formatting and client detection
│
├── .env.example               # Compact environment template
├── eslint.config.mjs          # Flat ESLint configuration
├── next.config.ts             # Next.js 16 configuration
├── package.json               # Dependencies and scripts
└── tsconfig.json              # TypeScript configuration
```

---

## 🔐 Centralized Authentication (`@anixlab/auth`)

Authentication in `anixlab-website` integrates seamlessly with **AnixAuth** (`auth.anixlab.in`):

- **Domain-wide SSO**: Users authenticated in any `.anixlab.in` service automatically stay authenticated here via `anix.session_token` (and `__Secure-anix.session_token`).
- **Session Verification**: Uses `getSession()` from `@anixlab/auth/server` for SSR and `createAnixAuthClient()` from `@anixlab/auth/client` with `credentials: "include"` for client UI navigation items.
- **Sign-In Flow**: Redirects users to `account.anixlab.in/sign-in` (with a sanitized `redirectTo` back to `www.anixlab.in`).

### AnixLab Ecosystem Ports & Services Matrix

| Service | Local Dev URL | Staging / Production URL | Role |
| :--- | :--- | :--- | :--- |
| **AnixAuth** | `http://localhost:3000` | `https://auth.anixlab.in` | Central Identity Provider (OIDC / Better-Auth) |
| **AnixLab Account** | `http://localhost:3001` | `https://account.anixlab.in` | User Profile, Security & Account Portal |
| **AnixLab Admin** | `http://localhost:3002` | `https://admin.anixlab.in` | Unified Ecosystem Administration & RBAC |
| **Anix Tool Kit** | `http://localhost:3010` | `https://toolkit.anixlab.in` | Developer & Utility Tools |
| **AnixLab Website** | `http://localhost:3020` | `https://www.anixlab.in` | Corporate Landing Page & Gateway |
| **AnixAMP** | `http://localhost:3050` | `https://amp.anixlab.in` | High-Fidelity Music Player & Cloud |
| **AniPic** | `http://localhost:3060` | `https://pic.anixlab.in` | Creative Image & Asset Studio |

All ecosystem hosts are defined directly in `src/lib/ecosystem.ts` and read from:
`NEXT_PUBLIC_WEBSITE_URL`, `NEXT_PUBLIC_ANIXAUTH_URL` (or `ANIXAUTH_URL`),
`NEXT_PUBLIC_ACCOUNT_URL`, `NEXT_PUBLIC_ADMIN_URL`, `NEXT_PUBLIC_TOOLKIT_URL`,
`NEXT_PUBLIC_PIC_URL`, and `NEXT_PUBLIC_AMP_URL`.
The canonical site URL comes from `BASE_URL` (production default `https://www.anixlab.in`).
Production SSO cookies use the confirmed `.anixlab.in` domain.

---

## 🚀 Quick Start

### 1. Prerequisites

- **Node.js**: `>=20.19.0` (Node 24 LTS recommended)
- **pnpm**: `v12.x` (`npm i -g pnpm`)
- **AnixAuth**: Running instance at `https://auth.anixlab.in` (production) or `http://localhost:3000` (development)

### 2. Setup

```bash
# Clone the repository
git clone https://github.com/AnixLab/anixlab-website.git
cd anixlab-website

# Install dependencies
pnpm install

# Setup environment variables
cp .env.example .env.local
```

### 3. Development & Build

```bash
# Start development server on port 3020
pnpm dev

# Typecheck (zero errors)
pnpm typecheck

# Lint codebase
pnpm lint

# Build for production
pnpm build
```

---

## 📄 License

Licensed under the [CC BY-NC 4.0](LICENSE) license.
