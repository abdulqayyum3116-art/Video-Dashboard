"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, LockKeyhole, Mail } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function LoginForm() {
  const router = useRouter();
  const headingId = useId();
  const emailId = useId();
  const passwordId = useId();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const supabase = createClient();
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      router.replace("/dashboard");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in.");
      setLoading(false);
    }
  }

  return (
    <div className="login-card">
      <span className="entry-icon" aria-hidden="true"><KeyRound size={24} /></span>
      <h1 id={headingId}>Welcome back<span>.</span></h1>
      <p>Sign in to your team workspace to manage your publishing queue.</p>
      <form onSubmit={submit} aria-labelledby={headingId}>
        {error && (
          <p className="form-error" role="alert" aria-live="polite">
            {error}
          </p>
        )}
        <div className="field">
          <label htmlFor={emailId}>Team email</label>
          <div className="input-wrap"><Mail size={18} aria-hidden="true" />
          <input
            placeholder="you@company.com"
            className="input"
            id={emailId}
            name="email"
            type="email"
            autoComplete="username"
            spellCheck={false}
            enterKeyHint="next"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (error) setError("");
            }}
            required
          />
          </div>
        </div>
        <div className="field">
          <label htmlFor={passwordId}>Password</label>
          <div className="password-wrap input-wrap">
            <LockKeyhole size={18} aria-hidden="true" />
            <input
              className="input password-input"
              id={passwordId}
              name="password"
              placeholder="Enter your password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              enterKeyHint="done"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError("");
              }}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-pressed={showPassword}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
            </button>
          </div>
        </div>
        <button type="submit" className="primary-button full" disabled={loading}>
          {loading ? (
            "Signing in…"
          ) : (
            <>
              Sign in to workspace
            </>
          )}
        </button>
      </form>
    </div>
  );
}
