import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasSupabaseConfig } from "@/lib/supabase/config";
import { LoginForm } from "@/components/login-form";
import { Brand } from "@/components/brand";
import { FilmPoster } from "@/components/film-poster";
import { PanelsTopLeft } from "lucide-react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in — ContentFlow",
};

export default async function LoginPage() {
  if (hasSupabaseConfig()) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) redirect("/dashboard");
  }

  return (
    <div className="login-shell">
      <header className="login-header">
        <Brand />
        <span className="workspace-label"><PanelsTopLeft size={16} aria-hidden="true" /> Team workspace</span>
      </header>
      <main className="login-layout">
        <section className="login-panel"><LoginForm /></section>
        <FilmPoster />
      </main>
    </div>
  );
}
