import { NextResponse } from "next/server";
import { getSession } from "@/auth/server";
import { toPublicSession } from "@/auth/public-session";

export async function GET() {
  const session = await getSession();
  return NextResponse.json(toPublicSession(session), {
    headers: { "Cache-Control": "no-store" },
  });
}
