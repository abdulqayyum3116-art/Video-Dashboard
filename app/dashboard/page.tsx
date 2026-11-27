import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Video } from "@/lib/types";
import { Dashboard } from "@/components/dashboard";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase.from("videos").select("*").order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load videos: ${error.message}`);

  return <Dashboard videos={(data ?? []) as Video[]} />;
}
