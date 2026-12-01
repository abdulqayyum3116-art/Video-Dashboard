import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { resolveWorkspaceAccess } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { Dashboard } from "@/components/dashboard";
import { UnauthorizedView } from "@/components/unauthorized-view";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard — ContentFlow",
};

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const access = resolveWorkspaceAccess(user);
  if (access.kind === "unauthorized") {
    return <UnauthorizedView email={access.email} />;
  }

  let query = supabase.from("videos").select("*").order("created_at", { ascending: false });
  if (access.kind === "editor") {
    query = query.eq("editor", access.editor);
  }

  const { data, error } = await query;

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") {
      throw new Error(
        "The Supabase videos table is not set up yet. Run supabase/migrations/202611270001_create_videos.sql in the Supabase SQL Editor.",
      );
    }
    throw new Error(`Could not load videos: ${error.message}`);
  }

  return <Dashboard videos={data ?? []} access={access} />;
}
