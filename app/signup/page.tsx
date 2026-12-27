"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { StatusMessage } from "@/components/ui/StatusMessage";

export default function SignupPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setError("Please enter your full name.");
      return;
    }

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: signupError } = await supabase.auth.signUp({
        email: trimmedEmail,
        password,
        options: {
          emailRedirectTo: new URL(
            "/auth/callback",
            window.location.origin,
          ).toString(),
          data: {
            full_name: trimmedName,
          },
        },
      });

      if (signupError) throw signupError;

      if (data.session) {
        router.push("/onboarding");
        return;
      }

      setMessage(
        "Account created successfully. Please check your email to confirm your account.",
      );
    } catch (signupError) {
      console.error("Signup error:", signupError);
      setError(
        signupError instanceof Error
          ? signupError.message
          : "Unable to create your account. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-2">
        <section className="hidden flex-col justify-between border-r border-[var(--border)] p-10 lg:flex" aria-labelledby="signup-value-heading">
          <div>
            <Link href="/" className="flex items-center gap-3" aria-label="AptiDude home">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--text-primary)] font-black text-[var(--background)]" aria-hidden="true">
                A
              </div>
              <span className="text-xl font-bold">
                Apti<span className="text-[var(--text-muted)]">Dude</span>
              </span>
            </Link>
          </div>

          <div className="max-w-md">
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Your preparation starts here
            </p>
            <h1 id="signup-value-heading" className="text-4xl font-bold leading-tight">
              Build your path to placement readiness.
            </h1>
            <p className="mt-5 leading-7 text-[var(--text-secondary)]">
              Learn concepts, train your skills, practice smarter, and understand exactly where you need to improve.
            </p>

            <ul className="mt-8 space-y-4" aria-label="AptiDude capabilities">
              {[
                "Personalized learning roadmap",
                "Topic-wise aptitude practice",
                "Performance and weakness analysis",
                "Company-focused preparation",
              ].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-[var(--emerald)]" aria-hidden="true" />
                  <span className="text-sm text-[var(--text-secondary)]">{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs text-[var(--text-muted)]">
            Learn. Train. Practice. Improve. Crack Placements.
          </p>
        </section>

        <section className="flex items-center justify-center px-6 py-12" aria-labelledby="signup-heading">
          <div className="w-full max-w-md">
            <div className="mb-8 lg:hidden">
              <Link href="/" className="flex items-center gap-3" aria-label="AptiDude home">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--text-primary)] font-black text-[var(--background)]" aria-hidden="true">
                  A
                </div>
                <span className="text-xl font-bold">
                  Apti<span className="text-[var(--text-muted)]">Dude</span>
                </span>
              </Link>
            </div>

            <header>
              <p className="text-sm text-[var(--text-secondary)]">Step 1 of your journey</p>
              <h2 id="signup-heading" className="mt-2 text-3xl font-bold">
                Create your account
              </h2>
              <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                Start building your personalized placement preparation path.
              </p>
            </header>

            <div className="mt-6 space-y-3" aria-live="polite">
              {error && <StatusMessage message={error} type="error" />}
              {message && <StatusMessage message={message} type="success" />}
            </div>

            <form onSubmit={handleSignup} className="mt-8 space-y-5" noValidate aria-busy={loading}>
              <div>
                <label htmlFor="signup-name" className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
                  Full name
                </label>
                <input
                  id="signup-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  required
                  aria-invalid={Boolean(error && !name.trim())}
                  disabled={loading}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div>
                <label htmlFor="signup-email" className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
                  Email
                </label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  autoCapitalize="none"
                  spellCheck={false}
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  aria-invalid={Boolean(error && !email.trim())}
                  disabled={loading}
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-60"
                />
              </div>

              <div>
                <label htmlFor="signup-password" className="mb-2 block text-sm font-medium text-[var(--text-secondary)]">
                  Password
                </label>
                <input
                  id="signup-password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  minLength={8}
                  required
                  aria-invalid={Boolean(error && password.length > 0 && password.length < 8)}
                  disabled={loading}
                  aria-describedby="signup-password-help"
                  className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] disabled:cursor-not-allowed disabled:opacity-60"
                />
                <p id="signup-password-help" className="mt-2 text-xs text-[var(--text-muted)]">
                  Use at least 8 characters.
                </p>
              </div>

              <button
                type="submit"
                disabled={loading}
                aria-disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--burgundy)] px-5 py-3.5 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--burgundy-deep)] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" aria-hidden="true" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </>
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[var(--text-secondary)]">
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-[var(--brass)] transition hover:text-[var(--text-primary)]">
                Sign in
              </Link>
            </p>

            <p className="mt-8 text-center text-xs leading-5 text-[var(--text-muted)]">
              By creating an account, you agree to use AptiDude for educational and placement preparation purposes.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
