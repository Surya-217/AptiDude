"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Target,
  TrendingUp,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type CategoryResult = {
  correct: number;
  total: number;
};

type AssessmentResult = {
  score: number;
  correct: number;
  total: number;
  categoryResults: Record<string, CategoryResult>;
};

const emptyResult: AssessmentResult = {
  score: 0,
  correct: 0,
  total: 0,
  categoryResults: {},
};

function getPerformanceLabel(score: number): string {
  if (score >= 80) {
    return "Strong foundation";
  }

  if (score >= 60) {
    return "Good foundation";
  }

  if (score >= 40) {
    return "Needs improvement";
  }

  return "Needs focused preparation";
}

function getPerformanceDescription(score: number): string {
  if (score >= 80) {
    return "You have demonstrated a strong aptitude foundation. Focus on speed, consistency, and advanced problem solving.";
  }

  if (score >= 60) {
    return "You have a good starting foundation. Target your weaker topics to improve placement readiness.";
  }

  if (score >= 40) {
    return "Your foundation is developing. A structured learning and practice routine will help improve your performance.";
  }

  return "Your assessment shows several areas that need attention. Start with fundamentals and build your skills progressively.";
}

export default function AssessmentResultPage() {
  const [result, setResult] =
    useState<AssessmentResult>(emptyResult);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    async function loadResult() {
      try {
        const supabase = createClient();

        // Get currently authenticated user
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user) {
          throw new Error("You must be signed in to view the assessment result.");
        }

        // Get latest assessment
        const {
          data: assessment,
          error: assessmentError,
        } = await supabase
          .from("assessments")
          .select(
            "id, score, correct_answers, total_questions, completed_at"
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
            setResult(emptyResult);
          }

          return;
        }

        // Get answers belonging to this assessment
        const {
          data: answers,
          error: answersError,
        } = await supabase
          .from("assessment_answers")
          .select(
            "question_id, category, selected_answer, correct_answer, is_correct"
          )
          .eq("assessment_id", assessment.id);

        if (answersError) {
          throw answersError;
        }

        // Build category performance
        const categoryResults: Record<string, CategoryResult> = {};

        for (const answer of answers ?? []) {
          if (!categoryResults[answer.category]) {
            categoryResults[answer.category] = {
              correct: 0,
              total: 0,
            };
          }

          categoryResults[answer.category].total += 1;

          if (answer.is_correct) {
            categoryResults[answer.category].correct += 1;
          }
        }

        const nextResult: AssessmentResult = {
          score: assessment.score ?? 0,
          correct: assessment.correct_answers ?? 0,
          total: assessment.total_questions ?? 0,
          categoryResults,
        };

        if (isMounted) {
          setResult(nextResult);
        }
      } catch (err) {
        console.error("Failed to load assessment result:", err);

        if (isMounted) {
          setError(
            err instanceof Error
              ? err.message
              : "Failed to load assessment result."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadResult();

    return () => {
      isMounted = false;
    };
  }, []);

  // Loading state
  if (isLoading) {
    return (
      <main className="min-h-screen bg-[#09090b] text-white">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900">
              <BarChart3
                size={24}
                className="animate-pulse"
              />
            </div>

            <h1 className="mt-6 text-2xl font-bold">
              Loading your result
            </h1>

            <p className="mt-2 text-sm text-zinc-500">
              Fetching your latest assessment performance...
            </p>
          </div>
        </div>
      </main>
    );
  }

  // Error state
  if (error) {
    return (
      <main className="min-h-screen bg-[#09090b] text-white">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="w-full max-w-md text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900">
              <XCircle size={24} />
            </div>

            <h1 className="mt-6 text-3xl font-bold">
              Unable to load result
            </h1>

            <p className="mt-3 text-sm leading-6 text-zinc-500">
              Something went wrong while fetching your assessment
              result.
            </p>

            <button
              onClick={() => window.location.reload()}
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              Try Again
              <ArrowRight size={16} />
            </button>
          </div>
        </div>
      </main>
    );
  }

  // No result
  if (result.total === 0) {
    return (
      <main className="min-h-screen bg-[#09090b] text-white">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="w-full max-w-md text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900">
              <Target size={24} />
            </div>

            <h1 className="mt-6 text-3xl font-bold">
              No assessment result found
            </h1>

            <p className="mt-3 text-sm leading-6 text-zinc-500">
              Complete the initial assessment to see your aptitude
              performance.
            </p>

            <Link
              href="/assessment"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              Start Assessment
              <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const incorrect = Math.max(result.total - result.correct, 0);

  const performanceLabel = getPerformanceLabel(
    result.score
  );

  const performanceDescription =
    getPerformanceDescription(result.score);

  const categoryEntries = Object.entries(
    result.categoryResults
  );

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto min-h-screen max-w-6xl px-6 py-8">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-900 pb-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-black">
              A
            </div>

            <div>
              <p className="font-bold">
                Apti<span className="text-zinc-500">Dude</span>
              </p>

              <p className="text-xs text-zinc-600">
                Assessment Result
              </p>
            </div>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-xl border border-zinc-800 px-4 py-2.5 text-sm text-zinc-400 transition hover:border-zinc-600 hover:text-white"
          >
            Dashboard
            <ArrowRight size={15} />
          </Link>
        </header>

        {/* Hero */}
        <section className="py-12">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-900">
              <CheckCircle2 size={28} />
            </div>

            <p className="mt-6 text-xs font-semibold uppercase tracking-widest text-zinc-600">
              Initial Assessment Complete
            </p>

            <h1 className="mt-3 text-4xl font-black tracking-tight sm:text-5xl">
              Your aptitude foundation
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-zinc-500">
              {performanceDescription}
            </p>
          </div>
        </section>

        {/* Score and Summary */}
        <section className="grid gap-6 lg:grid-cols-[320px_1fr]">

          {/* Score */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-8">
            <p className="text-xs uppercase tracking-widest text-zinc-600">
              Overall Score
            </p>

            <div className="mt-8 flex items-end gap-2">
              <span className="text-6xl font-black tracking-tight">
                {result.score}
              </span>

              <span className="mb-2 text-lg text-zinc-700">
                / 100
              </span>
            </div>

            <div className="mt-6 h-2 overflow-hidden rounded-full bg-zinc-900">
              <div
                className="h-full rounded-full bg-white transition-all duration-700"
                style={{
                  width: `${Math.min(
                    Math.max(result.score, 0),
                    100
                  )}%`,
                }}
              />
            </div>

            <p className="mt-5 text-sm font-medium text-zinc-300">
              {performanceLabel}
            </p>

            <p className="mt-2 text-sm text-zinc-600">
              {result.correct} correct out of{" "}
              {result.total} questions
            </p>
          </div>

          {/* Summary */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-8">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
                <BarChart3 size={19} />
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-zinc-600">
                  Assessment Summary
                </p>

                <h2 className="mt-1 text-xl font-bold">
                  Your current baseline
                </h2>
              </div>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-3">

              {/* Correct */}
              <div className="rounded-2xl border border-zinc-900 bg-zinc-900/40 p-5">
                <CheckCircle2 size={18} />

                <p className="mt-4 text-xs text-zinc-600">
                  Correct
                </p>

                <p className="mt-1 text-2xl font-black">
                  {result.correct}
                </p>
              </div>

              {/* Incorrect */}
              <div className="rounded-2xl border border-zinc-900 bg-zinc-900/40 p-5">
                <XCircle size={18} />

                <p className="mt-4 text-xs text-zinc-600">
                  Incorrect
                </p>

                <p className="mt-1 text-2xl font-black">
                  {incorrect}
                </p>
              </div>

              {/* Accuracy */}
              <div className="rounded-2xl border border-zinc-900 bg-zinc-900/40 p-5">
                <TrendingUp size={18} />

                <p className="mt-4 text-xs text-zinc-600">
                  Accuracy
                </p>

                <p className="mt-1 text-2xl font-black">
                  {result.score}%
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Category Performance */}
        <section className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-950 p-6 sm:p-8">
          <div>
            <p className="text-xs uppercase tracking-widest text-zinc-600">
              Topic Performance
            </p>

            <h2 className="mt-2 text-xl font-bold">
              Performance by category
            </h2>
          </div>

          {categoryEntries.length === 0 ? (
            <div className="mt-8 rounded-2xl border border-zinc-900 bg-zinc-900/30 p-6 text-sm text-zinc-500">
              Category performance is not available for this
              assessment.
            </div>
          ) : (
            <div className="mt-8 space-y-6">
              {categoryEntries.map(
                ([category, categoryResult]) => {
                  const categoryScore =
                    categoryResult.total > 0
                      ? Math.round(
                          (categoryResult.correct /
                            categoryResult.total) *
                            100
                        )
                      : 0;

                  return (
                    <div key={category}>
                      <div className="mb-2 flex items-center justify-between gap-4">
                        <span className="text-sm font-medium text-zinc-300">
                          {category}
                        </span>

                        <span className="text-sm text-zinc-600">
                          {categoryResult.correct}/
                          {categoryResult.total} ·{" "}
                          {categoryScore}%
                        </span>
                      </div>

                      <div className="h-2 overflow-hidden rounded-full bg-zinc-900">
                        <div
                          className="h-full rounded-full bg-white transition-all duration-700"
                          style={{
                            width: `${categoryScore}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          )}
        </section>

        {/* Recommendation */}
        <section className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-950 p-6 sm:p-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-600">
                Recommended Next Step
              </p>

              <h2 className="mt-2 text-xl font-bold">
                Build your personalised preparation path
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
                Use your assessment baseline to learn concepts,
                strengthen weak areas, and gradually improve your
                placement readiness.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
            >
              Continue to Dashboard
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>

        {/* Footer Navigation */}
        <div className="flex items-center justify-between py-8">
          <Link
            href="/assessment"
            className="flex items-center gap-2 text-sm text-zinc-600 transition hover:text-white"
          >
            <ArrowLeft size={15} />
            Retake Assessment
          </Link>

          <Link
            href="/progress"
            className="flex items-center gap-2 text-sm text-zinc-600 transition hover:text-white"
          >
            View Progress
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </main>
  );
}