import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { LoginForm } from "@/components/login-form";
import { Clapperboard } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function LoginPage() {
  if (process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (user) redirect("/dashboard");
  }

  return (
    <main className="login-shell">
      <section className="login-art">
        <div className="brand"><span className="brand-mark"><Clapperboard size={21} /></span><span>ContentFlow</span></div>
        <div className="login-message">
          <span className="eyebrow">Publishing operations</span>
          <h1>Every video.<br />Every channel.<br />One clear view.</h1>
          <p>Keep your production team aligned from final edit to published post—without another spreadsheet.</p>
        </div>
      </section>
      <section className="login-panel">
        <LoginForm />
      </section>
    </main>
  );
}
