import { NextResponse } from "next/server";
import { hasValidAdminSession } from "@/lib/adminAuth";

export async function GET(request: Request) {
  const authenticated = hasValidAdminSession(request);
  return NextResponse.json(
    { authenticated },
    {
      status: authenticated ? 200 : 401,
      headers: { "Cache-Control": "no-store" },
    }
  );
}
