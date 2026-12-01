"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOut } from "@/app/actions";

export function UnauthorizedView({ email }: { email: string }) {
  const router = useRouter();
  const [signingOut, startTransition] = useTransition();
  const [error, setError] = useState("");

  function handleSignOut() {
    setError("");
    startTransition(async () => {
      const result = await signOut();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.replace("/login");
      router.refresh();
    });
  }

  return (
    <main className="error-shell">
      <div className="error-card">
        <h1>Workspace access required</h1>
        <p>
          {email
            ? `The account ${email} is not assigned to an editor or management role in ContentFlow.`
            : "Your account is not assigned to an editor or management role in ContentFlow."}
        </p>
        {error && (
          <p className="form-error" role="alert" aria-live="polite">
            {error}
          </p>
        )}
        <button
          type="button"
          className="primary-button"
          onClick={handleSignOut}
          disabled={signingOut}
        >
          <LogOut size={17} aria-hidden="true" /> {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </main>
  );
}
