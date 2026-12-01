import { NextResponse } from "next/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

export async function GET() {
  const configured = hasSupabaseConfig();
  return NextResponse.json(
    {
      ok: configured,
      service: "content-flow-dashboard",
      supabaseConfigured: configured,
    },
    {
      status: configured ? 200 : 503,
      headers: { "Cache-Control": "no-store" },
    },
  );
}
