"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Lightbulb,
  Zap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const lessons = [
  {
    title: "Percentage Basics",
    description:
      "Understand what percentage means and how to calculate it.",
    duration: "8 min",
  },
  {
    title: "Percentage Change",
    description:
      "Learn increase, decrease, and percentage change.",
    duration: "10 min",
  },
  {
    title: "Profit & Loss",
    description:
      "Apply percentages to real-world profit and loss problems.",
    duration: "12 min",
  },
  {
    title: "Percentage Shortcuts",
    description:
      "Learn faster methods for placement aptitude questions.",
    duration: "7 min",
  },
];

export default function LearnPage() {
  const supabase = createClient();

  const [completedLessons, setCompletedLessons] = useState(0);
  const [masteryScore, setMasteryScore] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const totalLessons = lessons.length;

  const progress =
    totalLessons > 0
      ? Math.round((completedLessons / totalLessons) * 100)
      : 0;

  const currentLessonIndex =
    completedLessons >= totalLessons
      ? totalLessons - 1
      : completedLessons;

  const currentLesson = lessons[currentLessonIndex];

  useEffect(() => {
    async function loadProgress() {
      try {
        setLoading(true);
        setError("");

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user) {
          setError("Please sign in to continue.");
          return;
        }

        const { data, error: progressError } = await supabase
          .from("learning_progress")
          .select(
            "id, lessons_completed, total_lessons, mastery_score"
          )
          .eq("user_id", user.id)
          .eq("topic", "Percentage")
          .maybeSingle();

        if (progressError) {
          throw progressError;
        }

        if (data) {
          setCompletedLessons(
            Math.min(data.lessons_completed, lessons.length)

          );

          setMasteryScore(
            Math.max(0, Math.min(data.mastery_score, 100))
          );
        } else {
          const { error: insertError } = await supabase
            .from("learning_progress")
            .insert({
              user_id: user.id,
              topic: "Percentage",
              lessons_completed: 0,
              total_lessons: lessons.length,

              mastery_score: 0,
            });

          if (insertError) {
            throw insertError;
          }

          setCompletedLessons(0);
          setMasteryScore(0);
        }
      } catch (err) {
        console.error("Learning progress error:", err);
        setError("Unable to load your learning progress.");
      } finally {
        setLoading(false);
      }
    }

    loadProgress();
  },  [supabase, totalLessons]);

  async function completeCurrentLesson() {
    if (saving || completedLessons >= totalLessons) {
      return;
    }

    try {
      setSaving(true);
      setError("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        setError("Please sign in to continue.");
        return;
      }

      const newCompletedLessons = Math.min(
        completedLessons + 1,
        totalLessons
      );

      const newMasteryScore = Math.round(
        (newCompletedLessons / totalLessons) * 100
      );

      const { error: updateError } = await supabase
        .from("learning_progress")
        .update({
          lessons_completed: newCompletedLessons,
          total_lessons: lessons.length,
          mastery_score: newMasteryScore,
          updated_at: new Date().toISOString(),
        })
        .eq("user_id", user.id)
        .eq("topic", "Percentage");

      if (updateError) {
        throw updateError;
      }

      setCompletedLessons(newCompletedLessons);
      setMasteryScore(newMasteryScore);
    } catch (err) {
      console.error("Learning progress save error:", err);
      setError("Unable to save your lesson progress.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto min-h-screen max-w-7xl px-6 py-8">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-900 pb-6">
          <Link href="/dashboard" className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-black">
              A
            </div>

            <span className="font-bold">
              Apti<span className="text-zinc-500">Dude</span>
            </span>
          </Link>

          <Link
            href="/dashboard"
            className="text-sm text-zinc-600 hover:text-white"
          >
            Back to Dashboard
          </Link>
        </header>

        {/* Hero */}
        <section className="py-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
            Learn
          </p>

          <div className="mt-3 flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <h1 className="text-4xl font-black tracking-tight">
                Percentage
              </h1>

              <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
                Build the concept first. Then apply it through examples
                and placement-style challenges.
              </p>
            </div>

            <div className="flex items-center gap-3 text-sm text-zinc-500">
              <BookOpen size={17} />
              {totalLessons} lessons
            </div>
          </div>
        </section>

        {/* Error */}
        {error && (
          <div className="mb-6 rounded-2xl border border-red-900/50 bg-red-950/20 p-4 text-sm text-red-400">
            {error}
          </div>
        )}

        {/* Progress */}
        <section className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-600">
                Your progress
              </p>

              <h2 className="mt-2 text-xl font-bold">
                {loading ? "Loading..." : `${progress}% complete`}
              </h2>
            </div>

            <span className="text-sm text-zinc-600">
              {loading
                ? "Loading progress"
                : `${completedLessons} of ${totalLessons} lessons`}
            </span>
          </div>

          <div className="mt-5 h-2 rounded-full bg-zinc-900">
            <div
              className="h-full rounded-full bg-white transition-all duration-500"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>

          {!loading && (
            <p className="mt-4 text-xs text-zinc-600">
              Mastery score: {masteryScore}%
            </p>
          )}
        </section>

        {/* Current Concept */}
        <section className="mt-6 grid gap-6 lg:grid-cols-[1.4fr_0.6fr]">

          {/* Lesson */}
          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-7 sm:p-9">

            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-black">
                <Lightbulb size={19} />
              </div>

              <div>
                <p className="text-xs uppercase tracking-widest text-zinc-600">
                  Lesson {currentLessonIndex + 1}
                </p>

                <h2 className="mt-1 text-xl font-bold">
                  {currentLesson.title}
                </h2>
              </div>
            </div>

            {/* Concept */}
            <div className="mt-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                Concept
              </p>

              <p className="mt-3 text-sm leading-7 text-zinc-400">
                Percentage expresses a quantity as a part of 100.
                Percentage change tells us how much a value has
                increased or decreased compared with its original
                value.
              </p>
            </div>

            {/* Formula */}
            <div className="mt-7 rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                Formula
              </p>

              <p className="mt-4 text-lg font-bold">
                Percentage Change ={" "}
                <span className="text-zinc-400">
                  (Change ÷ Original Value) × 100
                </span>
              </p>
            </div>

            {/* Example */}
            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                Example
              </p>

              <h3 className="mt-3 text-lg font-semibold">
                A price increases from ₹500 to ₹600.
                What is the percentage increase?
              </h3>

              <div className="mt-5 space-y-3 text-sm text-zinc-500">
                <p>
                  <span className="text-zinc-300">Step 1:</span>{" "}
                  Change = 600 − 500 = ₹100
                </p>

                <p>
                  <span className="text-zinc-300">Step 2:</span>{" "}
                  Original value = ₹500
                </p>

                <p>
                  <span className="text-zinc-300">Step 3:</span>{" "}
                  Percentage increase = (100 ÷ 500) × 100
                </p>

                <p className="font-semibold text-white">
                  Answer = 20%
                </p>
              </div>
            </div>

            {/* CTA */}
            {completedLessons < totalLessons ? (
              <button
                type="button"
                onClick={completeCurrentLesson}
                disabled={saving || loading}
                className="group mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving..." : "Complete Lesson"}

                <CheckCircle2
                  size={17}
                  className="transition-transform group-hover:scale-110"
                />
              </button>
            ) : (
              <Link
                href="/train"
                className="group mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
              >
                Course Complete — Try Training

                <ArrowRight
                  size={17}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>
            )}
          </div>

          {/* Learning Path */}
          <aside className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">

            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
              Learning Path
            </p>

            <div className="mt-6 space-y-3">
              {lessons.map((lesson, index) => {
                const completed = index < completedLessons;
                const current = index === currentLessonIndex;

                return (
                  <div
                    key={lesson.title}
                    className={`rounded-2xl border p-4 ${
                      current
                        ? "border-white bg-white/[0.05]"
                        : "border-zinc-900"
                    }`}
                  >
                    <div className="flex items-start gap-3">

                      <div className="mt-0.5">
                        {completed ? (
                          <CheckCircle2
                            size={18}
                            className="text-zinc-300"
                          />
                        ) : (
                          <div
                            className={`flex h-[18px] w-[18px] items-center justify-center rounded-full border text-[10px] ${
                              current
                                ? "border-white text-white"
                                : "border-zinc-700 text-zinc-600"
                            }`}
                          >
                            {index + 1}
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold">
                          {lesson.title}
                        </p>

                        <p className="mt-1 text-xs leading-5 text-zinc-600">
                          {lesson.description}
                        </p>

                        <p className="mt-2 text-[11px] text-zinc-700">
                          {lesson.duration}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </section>

        {/* Learning Principle */}
        <section className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-950 p-7">

          <div className="flex items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900">
              <Zap size={19} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                AptiDude Method
              </p>

              <h2 className="mt-2 text-xl font-bold">
                Learn → Train → Master
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-500">
                Understand the concept first, reinforce it with
                guided examples, then solve questions under
                realistic placement conditions.
              </p>
            </div>
          </div>

        </section>

      </div>
    </main>
  );
}