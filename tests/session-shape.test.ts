import { describe, expect, it } from "vitest";
import { toPublicSession } from "@/auth/public-session";
import type { Session } from "@/auth/types";

const sampleSession: Session = {
  user: {
    id: "user-1",
    email: "person@example.invalid",
    name: "Example Person",
    role: "user",
  },
  expiresAt: 1_900_000_000,
};

describe("toPublicSession", () => {
  it("returns only user and expiresAt", () => {
    const body = toPublicSession(sampleSession) as unknown as Record<string, unknown>;

    expect(Object.keys(body).sort()).toEqual(["expiresAt", "user"]);
    expect(body.user).toEqual(sampleSession.user);
    expect(body.expiresAt).toBe(sampleSession.expiresAt);
  });

  it("never leaks credential-shaped fields", () => {
    const serialized = JSON.stringify(toPublicSession(sampleSession));

    expect(serialized).not.toMatch(/token|secret|bearer|refresh|jwt/i);
  });

  it("returns null when there is no session", () => {
    expect(toPublicSession(null)).toBeNull();
  });
});
