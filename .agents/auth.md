# Authentication Model (`@anixlab/auth`)

## Overview

`anixlab-website` authenticates users through the centralized identity provider **AnixAuth** (`auth.anixlab.in`) via `@anixlab/auth@1.0.0`.

## Unified Session Resolution

### Server-Side (Server Components & API Handlers)

```typescript
import { getSdkSession } from "@anixlab/auth/server";

export async function Navbar() {
  const session = await getSdkSession();
  const user = session?.user;
  // render user avatar or sign-in button
}
```

### Client-Side Components

```tsx
"use client";
import { useSession } from "@anixlab/auth/client";

export function UserNav() {
  const { data: session, isPending } = useSession();
  if (isPending) return null;
  if (!session) return <a href="/api/auth/login">Sign In</a>;
  return <span>{session.user.name}</span>;
}
```

## Single Sign-On (SSO) Flow

- Authenticated users on `anixlab.in` carry the root cookie `anix.session_token` (and `__Secure-anix.session_token`).
- Website validates this session directly against AnixAuth via `@anixlab/auth/client` (`credentials: "include"`, memory storage) and `@anixlab/auth/server`.
- Sign-in redirects to `account.anixlab.in/sign-in?redirectTo=...`.
