# Application Architecture

`anixlab-website` is a standalone Next.js 16 App Router application.

## Directory Layout

```
anixlab-website/
├── src/
│   ├── app/                   # App Router pages and API routes
│   │   ├── api/auth/          # Auth callback and logout handlers
│   │   ├── setting/           # User settings and theme controls
│   │   ├── layout.tsx         # Main layout wrapper
│   │   └── page.tsx           # Home landing page
│   ├── auth/                  # Authentication helpers and client exports
│   ├── components/            # UI components (Nav, Footer, Cards, Hero)
│   ├── head/                  # Dynamic SEO and meta utilities
│   ├── lib/                   # Utility helpers and schema validators
│   ├── providers/             # React providers (ThemeProvider, ToastProvider)
│   ├── styles/                # Tailwind CSS v4 styling rules
│   └── utils/                 # Formatting and browser utilities
```

## Data Flow & Operations

1. **Landing & Content**: Rendered via React Server Components (RSC) with zero client JavaScript overhead for static sections.
2. **Authentication Flow**: Header reads active session from `anix.session_token` (or `__Secure-anix.session_token`) cookie or prompts user to sign in at `account.anixlab.in`.
3. **Responsive UI**: Styled using Tailwind CSS v4 with dark/light mode toggle stored in client localStorage.
