import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "@/auth/types";

const getSession = vi.fn<() => Promise<Session | null>>();

vi.mock("@/auth/server", () => ({ getSession }));

const { GET } = await import("@/app/api/auth/session/route");

const sampleSession: Session = {
  user: {
    id: "user-1",
    email: "person@example.invalid",
    name: "Example Person",
    role: "user",
  },
  expiresAt: 1_900_000_000,
};

describe("GET /api/auth/session", () => {
  beforeEach(() => {
    getSession.mockReset();
  });

  it("returns only user and expiresAt", async () => {
    getSession.mockResolvedValue(sampleSession);

    const response = await GET();
    const body = (await response.json()) as Record<string, unknown>;

    expect(Object.keys(body).sort()).toEqual(["expiresAt", "user"]);
    expect(body.user).toEqual(sampleSession.user);
    expect(body.expiresAt).toBe(sampleSession.expiresAt);
    expect(response.headers.get("cache-control")).toBe("no-store");
  });

  it("never leaks credential-shaped fields", async () => {
    getSession.mockResolvedValue(sampleSession);

    const response = await GET();
    const serialized = await response.text();

    expect(serialized).not.toMatch(/token|secret|bearer|refresh|jwt/i);
  });

  it("returns null when there is no session", async () => {
    getSession.mockResolvedValue(null);

    const response = await GET();

    expect(await response.json()).toBeNull();
  });
});
