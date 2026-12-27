"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BriefcaseBusiness,
  Building2,
  CheckCircle2,
  Clock3,
  Loader2,
  Target,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import ProgressIndicator from "@/components/ui/ProgressIndicator";
import StatusMessage from "@/components/ui/StatusMessage";

type Goal = {
  title: string;
  description: string;
  role: string;
  icon: typeof Building2;
};

const goals: Goal[] = [
  {
    title: "Campus Placement",
    description: "Prepare for upcoming college placement drives.",
    icon: Building2,
    role: "Campus Placement Candidate",
  },
  {
    title: "Aptitude Mastery",
    description: "Build strong aptitude fundamentals from scratch.",
    icon: Target,
    role: "Aptitude Specialist",
  },
  {
    title: "MNC Preparation",
    description: "Prepare specifically for major company assessments.",
    icon: BriefcaseBusiness,
    role: "MNC Placement Candidate",
  },
];

const companies = [
  "TCS",
  "Infosys",
  "Wipro",
  "Accenture",
  "Cognizant",
  "Capgemini",
];

const preparationTimes = [
  "Less than 2 weeks",
  "2–4 weeks",
  "1–3 months",
  "3+ months",
];

const stepTitles = ["Main goal", "Target company", "Preparation time"];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [time, setTime] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const headingRef = useRef<HTMLHeadingElement>(null);

  const totalSteps = 3;
  const progressValue = (step / totalSteps) * 100;

  useEffect(() => {
    headingRef.current?.focus();
  }, [step]);

  useEffect(() => {
    let mounted = true;

    const checkUserState = async () => {
      try {
        if (mounted) {
          setError("");
          setLoading(true);
        }

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw new Error(userError.message);
        }

        if (!user) {
          router.replace("/login?redirect=%2Fonboarding");
          return;
        }

        const { data: assessment, error: assessmentError } =
          await supabase
            .from("assessments")
            .select("id")
            .eq("user_id", user.id)
            .limit(1)
            .maybeSingle();

        if (assessmentError) {
          throw new Error(assessmentError.message);
        }

        if (assessment) {
          router.replace("/dashboard");
          return;
        }

        const { data: profile, error: profileError } =
          await supabase
            .from("profiles")
            .select(
              "goal, preparation_goal, target_company, preparation_time"
            )
            .eq("id", user.id)
            .maybeSingle();

        if (profileError) {
          throw new Error(profileError.message);
        }

        if (!mounted) return;

        if (profile) {
          const existingGoal =
            profile.preparation_goal || profile.goal || "";

          if (existingGoal) {
            setGoal(existingGoal);
          }

          if (profile.target_company) {
            setSelectedCompany(profile.target_company);
          }

          if (profile.preparation_time) {
            setTime(profile.preparation_time);
          }

          if (
            existingGoal &&
            profile.target_company &&
            profile.preparation_time
          ) {
            router.replace("/assessment");
            return;
          }
        }
      } catch (checkError) {
        console.error("Onboarding check error:", checkError);

        if (!mounted) return;

        setError(
          checkError instanceof Error
            ? checkError.message
            : "Unable to load your onboarding information."
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    void checkUserState();

    return () => {
      mounted = false;
    };
  }, [router, supabase]);

  const nextStep = () => {
    setError("");

    if (step === 1 && !goal) {
      setError("Please select your main goal.");
      return;
    }

    if (step === 2 && !selectedCompany) {
      setError("Please select a target company.");
      return;
    }

    if (step < totalSteps) {
      setStep((current) => current + 1);
    }
  };

  const previousStep = () => {
    setError("");

    if (step > 1) {
      setStep((current) => current - 1);
    }
  };

  const saveProfile = async () => {
    setError("");
    setSaving(true);

    try {
      if (!goal || !selectedCompany || !time) {
        throw new Error("Please complete all onboarding steps.");
      }

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw new Error(userError.message);
      }

      if (!user) {
        router.replace("/login?redirect=%2Fonboarding");
        return;
      }

      const { data: existingAssessment, error: assessmentError } =
        await supabase
          .from("assessments")
          .select("id")
          .eq("user_id", user.id)
          .limit(1)
          .maybeSingle();

      if (assessmentError) {
        throw new Error(assessmentError.message);
      }

      if (existingAssessment) {
        router.replace("/dashboard");
        return;
      }

      const selectedGoal = goals.find(
        (item) => item.title === goal
      );

      const { error: profileError } = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            full_name:
              user.user_metadata?.full_name ||
              user.user_metadata?.name ||
              "",
            goal,
            preparation_goal: goal,
            target_role: selectedGoal?.role || goal,
            target_company: selectedCompany,
            preparation_time: time,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "id",
          }
        );

      if (profileError) {
        throw new Error(profileError.message);
      }

      router.replace("/assessment");
    } catch (saveError) {
      console.error("Onboarding save error:", saveError);

      setError(
        saveError instanceof Error
          ? saveError.message
          : "Something went wrong while saving your profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (saving) {
      return;
    }

    if (step < totalSteps) {
      nextStep();
      return;
    }

    await saveProfile();
  };

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[var(--background)] text-[var(--text-primary)]">
        <div
          className="flex flex-col items-center gap-4"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <Loader2
            size={24}
            className="animate-spin text-[var(--text-secondary)]"
            aria-hidden="true"
          />
          <p className="text-sm text-[var(--text-secondary)]">
            Loading your profile...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-8">
        <header className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--text-primary)] font-black text-[var(--background)]"
              aria-hidden="true"
            >
              A
            </div>
            <span className="font-bold">
              Apti<span className="text-[var(--text-muted)]">Dude</span>
            </span>
          </div>

          <p className="text-sm text-[var(--text-secondary)]">
            Step {step} of {totalSteps}
          </p>
        </header>

        <div className="mt-8" aria-label="Onboarding progress">
          <ProgressIndicator
            value={progressValue}
            max={100}
            label={`Step ${step} of ${totalSteps}: ${stepTitles[step - 1]}`}
            showValue={false}
          />
        </div>

        <nav
          aria-label="Onboarding steps"
          className="mt-4 grid grid-cols-3 gap-2"
        >
          {stepTitles.map((title, index) => {
            const stepNumber = index + 1;
            const isCurrent = stepNumber === step;
            const isComplete = stepNumber < step;

            return (
              <div
                key={title}
                className={`text-center text-xs ${
                  isCurrent || isComplete
                    ? "text-[var(--text-secondary)]"
                    : "text-[var(--text-muted)]"
                }`}
                aria-current={isCurrent ? "step" : undefined}
              >
                <span className="sr-only">
                  {isComplete
                    ? "Completed: "
                    : isCurrent
                      ? "Current: "
                      : "Upcoming: "}
                </span>
                {title}
              </div>
            );
          })}
        </nav>

        {error && (
          <div className="mt-6">
            <StatusMessage message={error} type="error" />
          </div>
        )}

        <section
          aria-labelledby="onboarding-heading"
          className="flex flex-1 items-center justify-center py-16"
        >
          <div className="w-full">
            {step === 1 && (
              <div>
                <div className="mb-10 text-center">
                  <p className="text-sm font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    Let&apos;s personalize your journey
                  </p>
                  <h1
                    id="onboarding-heading"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-3 text-3xl font-bold outline-none sm:text-4xl"
                  >
                    What&apos;s your main goal?
                  </h1>
                  <p
                    id="goal-description"
                    className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[var(--text-secondary)]"
                  >
                    Choose the goal that best matches what you want to
                    achieve with AptiDude.
                  </p>
                </div>

                <fieldset aria-describedby="goal-description" className="grid gap-4">
                  <legend className="sr-only">Main goal</legend>
                  {goals.map((item) => {
                    const Icon = item.icon;
                    const selected = goal === item.title;

                    return (
                      <button
                        key={item.title}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setGoal(item.title);
                          setError("");
                        }}
                        className={`flex w-full items-center gap-5 rounded-2xl border p-5 text-left transition ${
                          selected
                            ? "border-[var(--brass)] bg-[var(--surface-elevated)]"
                            : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-[var(--brass)] text-[var(--background)]"
                              : "bg-[var(--surface-elevated)] text-[var(--text-secondary)]"
                          }`}
                          aria-hidden="true"
                        >
                          <Icon size={21} />
                        </div>

                        <div className="flex-1">
                          <h2 className="font-semibold">{item.title}</h2>
                          <p className="mt-1 text-sm text-[var(--text-secondary)]">
                            {item.description}
                          </p>
                        </div>

                        {selected && (
                          <CheckCircle2
                            size={20}
                            className="shrink-0 text-[var(--brass)]"
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </fieldset>
              </div>
            )}

            {step === 2 && (
              <div>
                <div className="mb-10 text-center">
                  <p className="text-sm font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                    Target company
                  </p>
                  <h1
                    id="onboarding-heading"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-3 text-3xl font-bold outline-none sm:text-4xl"
                  >
                    Where do you want to prepare?
                  </h1>
                  <p
                    id="company-description"
                    className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[var(--text-secondary)]"
                  >
                    Select the company you want to focus on first.
                  </p>
                </div>

                <fieldset aria-describedby="company-description" className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  <legend className="sr-only">Target company</legend>
                  {companies.map((company) => {
                    const selected = selectedCompany === company;

                    return (
                      <button
                        key={company}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setSelectedCompany(company);
                          setError("");
                        }}
                        className={`rounded-2xl border px-5 py-6 font-semibold transition ${
                          selected
                            ? "border-[var(--brass)] bg-[var(--brass)] text-[var(--background)]"
                            : "border-[var(--border)] bg-[var(--surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        {company}
                        {selected && (
                          <span className="sr-only">, selected</span>
                        )}
                      </button>
                    );
                  })}
                </fieldset>
              </div>
            )}

            {step === 3 && (
              <div>
                <div className="mb-10 text-center">
                  <div
                    className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)]"
                    aria-hidden="true"
                  >
                    <Clock3 size={20} />
                  </div>

                  <h1
                    id="onboarding-heading"
                    ref={headingRef}
                    tabIndex={-1}
                    className="mt-6 text-3xl font-bold outline-none sm:text-4xl"
                  >
                    How much time do you have?
                  </h1>
                  <p
                    id="time-description"
                    className="mx-auto mt-4 max-w-lg text-sm leading-6 text-[var(--text-secondary)]"
                  >
                    We&apos;ll use this to shape your preparation roadmap.
                  </p>
                </div>

                <fieldset aria-describedby="time-description" className="grid gap-4 sm:grid-cols-2">
                  <legend className="sr-only">Preparation time</legend>
                  {preparationTimes.map((item) => {
                    const selected = time === item;

                    return (
                      <button
                        key={item}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => {
                          setTime(item);
                          setError("");
                        }}
                        className={`rounded-2xl border p-6 text-left transition ${
                          selected
                            ? "border-[var(--brass)] bg-[var(--surface-elevated)]"
                            : "border-[var(--border)] bg-[var(--surface)] hover:border-[var(--border-strong)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-4">
                          <p className="font-semibold">{item}</p>
                          {selected && (
                            <CheckCircle2
                              size={19}
                              className="text-[var(--brass)]"
                              aria-hidden="true"
                            />
                          )}
                        </div>

                        <p className="mt-2 text-sm text-[var(--text-secondary)]">
                          {selected
                            ? "Selected"
                            : "Use this for your preparation plan"}
                        </p>

                        {selected && (
                          <span className="sr-only">, selected</span>
                        )}
                      </button>
                    );
                  })}
                </fieldset>
              </div>
            )}
          </div>
        </section>

        <form
          onSubmit={handleSubmit}
          aria-busy={saving}
          className="flex items-center justify-between gap-4 border-t border-[var(--border)] pt-6"
        >
          <button
            type="button"
            onClick={previousStep}
            disabled={step === 1 || saving}
            className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft size={17} aria-hidden="true" />
            Back
          </button>

          <button
            type="submit"
            disabled={
              saving ||
              (step === 1 && !goal) ||
              (step === 2 && !selectedCompany) ||
              (step === 3 && !time)
            }
            className="flex items-center gap-2 rounded-xl bg-[var(--burgundy)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--burgundy-deep)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? (
              <span role="status" aria-live="polite" className="flex items-center gap-2">
                <Loader2
                  size={17}
                  className="animate-spin"
                  aria-hidden="true"
                />
                Saving...
              </span>
            ) : (
              <>
                {step === totalSteps ? "Start Assessment" : "Continue"}
                <ArrowRight size={17} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
