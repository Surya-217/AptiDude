"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import  StatusMessage  from "@/components/ui/StatusMessage";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = useMemo(() => createClient(), []);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;

    async function checkSession() {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!mounted) return;

        if (session) {
          const redirect = searchParams.get("redirect");
          router.replace(
            redirect && redirect.startsWith("/")
              ? redirect
              : "/onboarding",
          );
          return;
        }
      } catch (sessionError) {
        console.error("Session check error:", sessionError);
      } finally {
        if (mounted) setCheckingSession(false);
      }
    }

    void checkSession();

    return () => {
      mounted = false;
    };
  }, [router, searchParams, supabase]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError) throw signInError;

      const redirect = searchParams.get("redirect");
      router.replace(
        redirect && redirect.startsWith("/")
          ? redirect
          : "/onboarding",
      );
    } catch (loginError) {
      console.error("Login error:", loginError);
      setError(
        loginError instanceof Error
          ? loginError.message
          : "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <main
        className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6 text-[var(--text-primary)]"
        aria-busy="true"
      >
        <div role="status" aria-live="polite" className="text-sm text-[var(--text-secondary)]">
          Checking session...
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6 py-10 text-[var(--text-primary)]">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-2xl">
          <header className="mb-8">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-[var(--text-muted)]">
              AptiDude
            </p>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              Welcome back
            </h1>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              Sign in to continue your placement preparation.
            </p>
          </header>

          <form onSubmit={handleLogin} noValidate aria-busy={loading}>
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-2 block text-sm font-medium text-[var(--text-secondary)]"
                >
                  Email
                </label>
                <input
                  id="login-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  required
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "login-error" : undefined}
                  disabled={loading}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-2 block text-sm font-medium text-[var(--text-secondary)]"
                >
                  Password
                </label>
                <input
                  id="login-password"
                  name="password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                  required
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? "login-error" : undefined}
                  disabled={loading}
                  placeholder="Enter your password"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              {error && (
                <div id="login-error">
                  <StatusMessage message={error} type="error" />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                aria-disabled={loading}
                className="flex w-full items-center justify-center rounded-xl bg-[var(--burgundy)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--burgundy-deep)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[var(--background)] px-6 text-[var(--text-primary)]">
          <div role="status" aria-live="polite" className="text-sm text-[var(--text-secondary)]">
            Loading sign in...
          </div>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
