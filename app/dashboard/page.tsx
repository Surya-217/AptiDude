"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Building2,
  LayoutDashboard,
  Play,
  Target,
  Trophy,
  Zap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import ProgressIndicator from "@/components/ui/ProgressIndicator";
import StatusMessage from "@/components/ui/StatusMessage";

type CategoryResult = {
  name: string;
  correct: number;
  total: number;
  score: number;
};

type DashboardData = {
  score: number;
  correct: number;
  total: number;
  categories: CategoryResult[];
  hasAssessment: boolean;
};

const navigation = [
  {
    label: "Dashboard",
    href: "/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "Learn",
    href: "/learn",
    icon: BookOpen,
  },
  {
    label: "Train",
    href: "/train",
    icon: Zap,
  },
  {
    label: "Practice",
    href: "/practice",
    icon: Target,
  },
  {
    label: "AI Mentor",
    href: "/mentor",
    icon: Brain,
  },
  {
    label: "Progress",
    href: "/progress",
    icon: BarChart3,
  },
  {
    label: "Companies",
    href: "/companies",
    icon: Building2,
  },
];

const mobileNavigation = [
  navigation[0],
  navigation[1],
  navigation[3],
  navigation[4],
  navigation[6],
];

function getTodayLabel() {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
}

function getGreeting() {
  const hour = new Date().getHours();

  if (hour < 12) {
    return "Good morning";
  }

  if (hour < 17) {
    return "Good afternoon";
  }

  return "Good evening";
}

export default function DashboardPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [data, setData] = useState<DashboardData>({
    score: 0,
    correct: 0,
    total: 0,
    categories: [],
    hasAssessment: false,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadDashboard() {
      try {
        setError("");

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user) {
          router.replace("/login?redirect=%2Fdashboard");
          return;
        }

        const { data: assessment, error: assessmentError } = await supabase
          .from("assessments")
          .select(
            "id, score, correct_answers, total_questions, completed_at",
          )
          .eq("user_id", user.id)
          .order("completed_at", { ascending: false })
          .limit(1)
          .maybeSingle();

        if (assessmentError) {
          throw assessmentError;
        }

        if (!assessment) {
          if (isMounted) {
            setData({
              score: 0,
              correct: 0,
              total: 0,
              categories: [],
              hasAssessment: false,
            });
          }

          return;
        }

        const { data: answers, error: answersError } = await supabase
          .from("assessment_answers")
          .select("category, is_correct")
          .eq("assessment_id", assessment.id);

        if (answersError) {
          throw answersError;
        }

        const categoryMap: Record<
          string,
          {
            correct: number;
            total: number;
          }
        > = {};

        for (const answer of answers ?? []) {
          if (!categoryMap[answer.category]) {
            categoryMap[answer.category] = {
              correct: 0,
              total: 0,
            };
          }

          categoryMap[answer.category].total += 1;

          if (answer.is_correct) {
            categoryMap[answer.category].correct += 1;
          }
        }

        const categories: CategoryResult[] = Object.entries(categoryMap)
          .map(([name, category]) => ({
            name,
            correct: category.correct,
            total: category.total,
            score:
              category.total > 0
                ? Math.round((category.correct / category.total) * 100)
                : 0,
          }))
          .sort((a, b) => a.score - b.score);

        if (isMounted) {
          setData({
            score: assessment.score ?? 0,
            correct: assessment.correct_answers ?? 0,
            total: assessment.total_questions ?? 0,
            categories,
            hasAssessment: true,
          });
        }
      } catch (err) {
        console.error("Dashboard loading error:", err);

        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load dashboard.",
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    void loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [router, supabase]);

  const weakestTopic = data.categories[0];
  const placementReadiness = data.score;
  const accuracy =
    data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0;

  const nextActionTitle = data.hasAssessment
    ? weakestTopic
      ? `Strengthen ${weakestTopic.name}`
      : "Continue your preparation"
    : "Complete your baseline assessment";

  const nextActionDescription = data.hasAssessment
    ? weakestTopic
      ? `Your assessment score in ${weakestTopic.name} is ${weakestTopic.score}%. Focus on the fundamentals and reinforce them through practice.`
      : "Keep building your aptitude skills with focused learning and practice."
    : "Take your first assessment to measure your current aptitude level and identify the areas you should focus on.";

  const nextActionHref = data.hasAssessment ? "/learn" : "/assessment";

  if (isLoading) {
    return (
      <main
        className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]"
        aria-busy="true"
      >
        <div className="flex min-h-screen items-center justify-center px-6">
          <div
            className="text-center"
            role="status"
            aria-live="polite"
          >
            <div
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-elevated)]"
              aria-hidden="true"
            >
              <BarChart3 size={24} className="animate-pulse" />
            </div>

            <h1 className="mt-6 text-2xl font-bold">
              Loading dashboard
            </h1>

            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Fetching your latest preparation data...
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="w-full max-w-md text-center">
            <div
              className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--surface-elevated)]"
              aria-hidden="true"
            >
              <Target size={24} />
            </div>

            <h1 className="mt-6 text-3xl font-bold">
              Unable to load dashboard
            </h1>

            <div className="mt-4 text-left">
              <StatusMessage
                message={error}
                type="error"
              />
            </div>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[var(--text-primary)] px-5 py-3 text-sm font-semibold text-[var(--background)] transition hover:opacity-90"
            >
              Try Again
              <ArrowRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text-primary)] pb-20 lg:pb-0">
      <div className="flex min-h-screen">
        {/* Desktop sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-[var(--border)] bg-[var(--surface)] px-4 py-6 lg:flex lg:flex-col">
          <Link
            href="/"
            className="flex items-center gap-3 px-3"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--text-primary)] font-black text-[var(--background)]"
              aria-hidden="true"
            >
              A
            </div>

            <span className="font-bold">
              Apti<span className="text-[var(--text-muted)]">Dude</span>
            </span>
          </Link>

          <nav
            className="mt-10 flex-1 space-y-1"
            aria-label="Primary navigation"
          >
            {navigation.map((item) => {
              const Icon = item.icon;
              const active = item.label === "Dashboard";

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition focus-visible:outline-offset-2 ${
                    active
                      ? "bg-[var(--surface-elevated)] text-[var(--text-primary)]"
                      : "text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-secondary)]"
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          {/* Topbar */}
          <header className="flex h-20 items-center justify-between border-b border-[var(--border)] px-6 lg:px-8">
            <div className="lg:hidden">
              <Link
                href="/"
                className="flex items-center gap-2"
              >
                <div
                  className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--text-primary)] text-sm font-black text-[var(--background)]"
                  aria-hidden="true"
                >
                  A
                </div>

                <span className="font-bold">
                  Apti<span className="text-[var(--text-muted)]">Dude</span>
                </span>
              </Link>
            </div>

            <div className="hidden lg:block">
              <p className="text-sm text-[var(--text-secondary)]">
                Your preparation command center
              </p>
            </div>

            <div
              role="img"
              aria-label="Signed-in user"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--surface-elevated)] text-xs font-bold text-[var(--text-primary)]"
            >
              S
            </div>
          </header>

          <div className="flex-1 px-6 py-8 lg:px-8">
            <div className="mx-auto max-w-7xl">
              {/* Greeting */}
              <section
                aria-labelledby="dashboard-heading"
                className="mb-8"
              >
                <p className="text-sm text-[var(--text-secondary)]">
                  {getTodayLabel()}
                </p>

                <h1
                  id="dashboard-heading"
                  className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl"
                >
                  {getGreeting()}
                </h1>

                <p className="mt-2 text-[var(--text-secondary)]">
                  Here&apos;s what you should focus on today.
                </p>
              </section>

              {/* Next Best Action */}
              <section
                aria-labelledby="next-action-heading"
                className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-7"
              >
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                  <div className="flex items-start gap-4">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--burgundy)] text-[var(--text-primary)]"
                      aria-hidden="true"
                    >
                      <Brain size={21} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
                        Next Best Action
                      </p>

                      <h2
                        id="next-action-heading"
                        className="mt-2 text-xl font-bold"
                      >
                        {nextActionTitle}
                      </h2>

                      <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--text-secondary)]">
                        {nextActionDescription}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={nextActionHref}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--burgundy)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:opacity-90"
                  >
                    {data.hasAssessment ? "Continue" : "Start Assessment"}
                    <ArrowRight size={17} aria-hidden="true" />
                  </Link>
                </div>
              </section>

              {/* Stats */}
              <section
                aria-labelledby="overview-heading"
                className="mt-6"
              >
                <h2 id="overview-heading" className="sr-only">
                  Preparation overview
                </h2>

                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <p className="text-xs text-[var(--text-muted)]">
                      Placement Readiness
                    </p>

                    {data.hasAssessment ? (
                      <>
                        <div className="mt-3 flex items-end gap-2">
                          <span className="font-mono text-3xl font-black">
                            {placementReadiness}
                          </span>
                          <span className="mb-1 text-sm text-[var(--text-muted)]">
                            / 100
                          </span>
                        </div>

                        <div className="mt-4">
                          <ProgressIndicator
                            value={placementReadiness}
                            max={100}
                            label={`Placement Readiness: ${placementReadiness}%`}
                            showValue={false}
                          />
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="mt-3 text-2xl font-black text-[var(--text-secondary)]">
                          Not assessed
                        </p>
                        <p className="mt-2 text-xs text-[var(--text-muted)]">
                          Complete your baseline assessment.
                        </p>
                      </>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <p className="text-xs text-[var(--text-muted)]">
                      Accuracy
                    </p>

                    {data.hasAssessment ? (
                      <>
                        <p className="mt-3 font-mono text-3xl font-black">
                          {accuracy}%
                        </p>
                        <p className="mt-2 text-xs text-[var(--text-muted)]">
                          Based on latest assessment
                        </p>
                      </>
                    ) : (
                      <>
                        <p className="mt-3 text-2xl font-black text-[var(--text-secondary)]">
                          Not assessed
                        </p>
                        <p className="mt-2 text-xs text-[var(--text-muted)]">
                          Take an assessment to measure accuracy.
                        </p>
                      </>
                    )}
                  </div>

                  <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5">
                    <p className="text-xs text-[var(--text-muted)]">
                      Questions Solved
                    </p>
                    <p className="mt-3 font-mono text-3xl font-black">
                      {data.hasAssessment ? data.total : 0}
                    </p>
                    <p className="mt-2 text-xs text-[var(--text-muted)]">
                      {data.hasAssessment
                        ? "Latest assessment"
                        : "Start your preparation"}
                    </p>
                  </div>
                </div>
              </section>

              {/* Main Grid */}
              <section className="mt-6 grid gap-6 lg:grid-cols-3">
                {/* Weak Topics */}
                <section
                  aria-labelledby="weak-topics-heading"
                  className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 lg:col-span-2"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                        Performance
                      </p>
                      <h2
                        id="weak-topics-heading"
                        className="mt-2 text-xl font-bold"
                      >
                        Weak Topics
                      </h2>
                    </div>

                    <Link
                      href="/progress"
                      className="text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
                    >
                      View all
                    </Link>
                  </div>

                  {data.categories.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6">
                      <div className="flex items-start gap-4">
                        <div
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)]"
                          aria-hidden="true"
                        >
                          <BarChart3 size={18} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[var(--text-secondary)]">
                            No performance data yet
                          </p>
                          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                            Complete your baseline assessment to identify your
                            strongest and weakest aptitude areas.
                          </p>
                          <Link
                            href="/assessment"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[var(--text-primary)] hover:opacity-80"
                          >
                            Take Assessment
                            <ArrowRight size={15} aria-hidden="true" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-8 space-y-6">
                      {data.categories.slice(0, 3).map((topic) => (
                        <div key={topic.name}>
                          <div className="mb-2 flex justify-between gap-4">
                            <span className="text-sm font-medium text-[var(--text-secondary)]">
                              {topic.name}
                            </span>
                            <span className="font-mono text-sm text-[var(--text-muted)]">
                              {topic.score}%
                            </span>
                          </div>

                          <ProgressIndicator
                            value={topic.score}
                            max={100}
                            label={`${topic.name}: ${topic.score}%`}
                            showValue={false}
                          />

                          <p className="mt-2 text-xs text-[var(--text-muted)]">
                            {topic.correct}/{topic.total} correct
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Company Focus */}
                <section
                  aria-labelledby="company-focus-heading"
                  className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
                >
                  <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                    Company Focus
                  </p>

                  <h2
                    id="company-focus-heading"
                    className="mt-2 text-xl font-bold"
                  >
                    Explore Companies
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
                    Explore company-specific aptitude patterns, preparation
                    resources, and placement-focused practice.
                  </p>

                  <div className="mt-6 rounded-2xl bg-[var(--surface-elevated)] p-4">
                    <div className="flex items-center gap-3">
                      <Building2 size={18} aria-hidden="true" />
                      <span className="text-sm font-semibold">
                        Company preparation
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-5 text-[var(--text-muted)]">
                      Choose a target company to start focused preparation.
                    </p>
                  </div>

                  <Link
                    href="/companies"
                    className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                  >
                    Explore Companies
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </section>
              </section>

              {/* Continue Learning */}
              <section
                aria-labelledby="continue-heading"
                className="mt-6 grid gap-6 md:grid-cols-2"
              >
                <h2 id="continue-heading" className="sr-only">
                  Continue preparation
                </h2>

                <section
                  aria-labelledby="learning-heading"
                  className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-elevated)]"
                      aria-hidden="true"
                    >
                      <BookOpen size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-[var(--text-muted)]">
                        Continue Learning
                      </p>
                      <h3 id="learning-heading" className="mt-1 font-bold">
                        Percentages
                      </h3>
                    </div>
                  </div>

                  <p className="mt-6 text-sm leading-6 text-[var(--text-secondary)]">
                    Build your aptitude fundamentals through structured lessons
                    and practical examples.
                  </p>

                  <Link
                    href="/learn"
                    className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-[var(--burgundy)] px-4 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:opacity-90"
                  >
                    Continue Learning
                    <Play size={15} aria-hidden="true" />
                  </Link>
                </section>

                <section
                  aria-labelledby="challenge-heading"
                  className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-elevated)]"
                      aria-hidden="true"
                    >
                      <Trophy size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-[var(--text-muted)]">
                        Daily Challenge
                      </p>
                      <h3 id="challenge-heading" className="mt-1 font-bold">
                        Aptitude Training
                      </h3>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-6 text-[var(--text-secondary)]">
                    Practice aptitude questions and improve your speed,
                    accuracy, and problem-solving skills.
                  </p>

                  <div className="mt-5 flex items-center gap-4 text-xs text-[var(--text-muted)]">
                    <span>Practice</span>
                    <span aria-hidden="true">•</span>
                    <span>Track Progress</span>
                  </div>

                  <Link
                    href="/train"
                    className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)]"
                  >
                    Start Training
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </section>
              </section>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile navigation */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 border-t border-[var(--border)] bg-[var(--surface)]/95 px-2 py-2 backdrop-blur lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-5 gap-1">
          {mobileNavigation.map((item) => {
            const Icon = item.icon;
            const active = item.label === "Dashboard";

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-12 flex-col items-center justify-center gap-1 rounded-xl px-2 py-2 text-[11px] font-medium transition ${
                  active
                    ? "bg-[var(--surface-elevated)] text-[var(--text-primary)]"
                    : "text-[var(--text-muted)] hover:bg-[var(--surface-elevated)] hover:text-[var(--text-secondary)]"
                }`}
              >
                <Icon size={17} aria-hidden="true" />
                <span>{item.label === "Dashboard" ? "Home" : item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </main>
  );
}
