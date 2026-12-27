"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Lightbulb,
  RotateCcw,
  Target,
  XCircle,
  Zap,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Question = {
  id: number;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
};

const questions: Question[] = [
  {
    id: 1,
    question:
      "A shirt costs ₹800. It is sold at a 15% discount. What is the selling price?",
    options: ["₹680", "₹700", "₹720", "₹740"],
    answer: 0,
    explanation:
      "15% of ₹800 = ₹120. Therefore, selling price = ₹800 − ₹120 = ₹680.",
  },
  {
    id: 2,
    question:
      "A number is increased from 200 to 250. What is the percentage increase?",
    options: ["20%", "25%", "30%", "35%"],
    answer: 1,
    explanation:
      "Increase = 250 − 200 = 50. Percentage increase = (50 ÷ 200) × 100 = 25%.",
  },
  {
    id: 3,
    question: "What is 35% of 400?",
    options: ["120", "130", "140", "150"],
    answer: 2,
    explanation:
      "35% of 400 = (35 ÷ 100) × 400 = 140.",
  },
  {
    id: 4,
    question:
      "A value decreases from 500 to 400. What is the percentage decrease?",
    options: ["10%", "15%", "20%", "25%"],
    answer: 2,
    explanation:
      "Decrease = 500 − 400 = 100. Percentage decrease = (100 ÷ 500) × 100 = 20%.",
  },
  {
    id: 5,
    question: "If 40% of a number is 80, what is the number?",
    options: ["160", "180", "200", "220"],
    answer: 2,
    explanation:
      "40% × Number = 80. Therefore, Number = 80 ÷ 0.40 = 200.",
  },
];

export default function TrainPage() {
  const supabase = createClient();

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const question = questions[currentQuestion];

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(index);

    if (index === question.answer) {
      setScore((current) => current + 1);
    }
  };

  const finishTraining = async () => {
    if (selectedAnswer === null || saving) return;

    try {
      setSaving(true);
      setSaveError("");

      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw userError;
      }

      if (!user) {
        setSaveError("Please sign in to continue.");
        return;
      }

      // React state may not contain the last answer yet,
      // so calculate the final score manually.
      const finalScore =
        score + (selectedAnswer === question.answer ? 1 : 0);

      const trainingAccuracy = Math.round(
        (finalScore / questions.length) * 100
      );

      const { data: progress, error: progressError } = await supabase
        .from("learning_progress")
        .select("id, lessons_completed, total_lessons, mastery_score")
        .eq("user_id", user.id)
        .eq("topic", "Percentage")
        .maybeSingle();

      if (progressError) {
        throw progressError;
      }

      if (progress) {
        const currentMastery = progress.mastery_score ?? 0;

        // Keep previous mastery and combine it with
        // the latest training performance.
        const newMastery = Math.round(
          currentMastery * 0.7 + trainingAccuracy * 0.3
        );

        const { error: updateError } = await supabase
          .from("learning_progress")
          .update({
            mastery_score: newMastery,
            updated_at: new Date().toISOString(),
          })
          .eq("id", progress.id)
          .eq("user_id", user.id);

        if (updateError) {
          throw updateError;
        }
      } else {
        const { error: insertError } = await supabase
          .from("learning_progress")
          .insert({
            user_id: user.id,
            topic: "Percentage",
            lessons_completed: 0,
            total_lessons: questions.length,
            mastery_score: trainingAccuracy,
          });

        if (insertError) {
          throw insertError;
        }
      }

      setScore(finalScore);
      setCompleted(true);
    } catch (error: unknown) {
      console.error("Training save error:", error);

      if (error && typeof error === "object") {
        console.error("Training save error details:", {
          message: "message" in error ? error.message : undefined,
          code: "code" in error ? error.code : undefined,
          details: "details" in error ? error.details : undefined,
          hint: "hint" in error ? error.hint : undefined,
        });
      }

      if (error instanceof Error) {
        setSaveError(error.message);
      } else if (
        error &&
        typeof error === "object" &&
        "message" in error
      ) {
        setSaveError(String(error.message));
      } else {
        setSaveError("Unable to save your training result.");
      }
    } finally {
      setSaving(false);
    }
  };

  const nextQuestion = () => {
    if (selectedAnswer === null) return;

    if (currentQuestion === questions.length - 1) {
      void finishTraining();
      return;
    }

    setCurrentQuestion((current) => current + 1);
    setSelectedAnswer(null);
  };

  const restartTraining = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setCompleted(false);
    setSaving(false);
    setSaveError("");
  };

  const accuracy = Math.round((score / questions.length) * 100);

  if (completed) {
    return (
      <main className="min-h-screen bg-[#09090b] text-white">
        <div className="mx-auto flex min-h-screen max-w-3xl items-center justify-center px-6 py-12">
          <div className="w-full rounded-3xl border border-zinc-800 bg-zinc-950 p-8 text-center sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-black">
              <CheckCircle2 size={30} />
            </div>

            <p className="mt-7 text-xs font-semibold uppercase tracking-widest text-zinc-600">
              Training complete
            </p>

            <h1 className="mt-3 text-4xl font-black">
              Nice work.
            </h1>

            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-zinc-500">
              You&apos;ve completed this percentage training challenge.
              Your performance has been saved to your learning progress.
            </p>

            <div className="mx-auto mt-9 grid max-w-md grid-cols-2 gap-4">
              <div className="rounded-2xl border border-zinc-800 p-5">
                <p className="text-xs text-zinc-600">Score</p>

                <p className="mt-2 text-3xl font-black">
                  {score}/{questions.length}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-800 p-5">
                <p className="text-xs text-zinc-600">Accuracy</p>

                <p className="mt-2 text-3xl font-black">
                  {accuracy}%
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                onClick={restartTraining}
                className="flex items-center justify-center gap-2 rounded-xl border border-zinc-800 px-5 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900"
              >
                <RotateCcw size={16} />
                Try Again
              </button>

              <Link
                href="/practice"
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
              >
                Go to Practice
                <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto min-h-screen max-w-4xl px-6 py-8">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-900 pb-6">
          <Link
            href="/learn"
            className="flex items-center gap-2 text-sm text-zinc-600 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Back to Learn
          </Link>

          <div className="flex items-center gap-2">
            <Zap size={16} />

            <span className="text-sm font-semibold">
              Training
            </span>
          </div>
        </header>

        {/* Progress */}
        <section className="pt-8">
          <div className="flex items-center justify-between text-xs text-zinc-600">
            <span>Percentage · Training Challenge</span>

            <span>
              {currentQuestion + 1} / {questions.length}
            </span>
          </div>

          <div className="mt-3 h-1.5 rounded-full bg-zinc-900">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{
                width: `${
                  ((currentQuestion + 1) / questions.length) * 100
                }%`,
              }}
            />
          </div>
        </section>

        {/* Question */}
        <section className="mt-10 rounded-3xl border border-zinc-800 bg-zinc-950 p-7 sm:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
              <Target size={18} />
            </div>

            <div>
              <p className="text-xs uppercase tracking-widest text-zinc-600">
                Question {currentQuestion + 1}
              </p>

              <p className="mt-1 text-xs text-zinc-700">
                Test your understanding
              </p>
            </div>
          </div>

          <h1 className="mt-8 text-2xl font-bold leading-relaxed sm:text-3xl">
            {question.question}
          </h1>

          {/* Options */}
          <div className="mt-8 space-y-3">
            {question.options.map((option, index) => {
              const selected = selectedAnswer === index;
              const correct = index === question.answer;

              let optionStyle =
                "border-zinc-800 bg-zinc-900/30 hover:border-zinc-600";

              if (selected && correct) {
                optionStyle =
                  "border-emerald-500/50 bg-emerald-500/10";
              }

              if (selected && !correct) {
                optionStyle =
                  "border-red-500/50 bg-red-500/10";
              }

              if (
                selectedAnswer !== null &&
                correct &&
                !selected
              ) {
                optionStyle =
                  "border-emerald-500/50 bg-emerald-500/10";
              }

              return (
                <button
                  key={option}
                  onClick={() => handleAnswer(index)}
                  disabled={selectedAnswer !== null || saving}
                  className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${optionStyle}`}
                >
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-sm font-bold text-zinc-500">
                    {String.fromCharCode(65 + index)}
                  </span>

                  <span className="flex-1 text-sm font-medium text-zinc-300">
                    {option}
                  </span>

                  {selectedAnswer !== null && correct && (
                    <CheckCircle2
                      size={19}
                      className="text-emerald-400"
                    />
                  )}

                  {selected && !correct && (
                    <XCircle
                      size={19}
                      className="text-red-400"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Feedback */}
          {selectedAnswer !== null && (
            <div className="mt-7 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
              <div className="flex items-start gap-3">
                <Lightbulb
                  size={19}
                  className="mt-0.5 shrink-0"
                />

                <div>
                  <p className="text-sm font-semibold">
                    {selectedAnswer === question.answer
                      ? "Correct!"
                      : "Not quite."}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    {question.explanation}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Save Error */}
          {saveError && (
            <div className="mt-6 rounded-2xl border border-red-900/50 bg-red-950/20 p-4 text-sm text-red-400">
              {saveError}
            </div>
          )}

          {/* Controls */}
          <div className="mt-8 flex items-center justify-between border-t border-zinc-900 pt-6">
            <div className="flex items-center gap-2 text-xs text-zinc-700">
              <CheckCircle2 size={14} />
              {score} correct
            </div>

            <button
              onClick={nextQuestion}
              disabled={selectedAnswer === null || saving}
              className="flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-30"
            >
              {saving
                ? "Saving..."
                : currentQuestion === questions.length - 1
                  ? "Finish Training"
                  : "Next Question"}

              <ArrowRight size={16} />
            </button>
          </div>
        </section>

        {/* Tip */}
        <div className="mt-6 flex items-center gap-3 rounded-2xl border border-zinc-900 px-5 py-4">
          <Lightbulb size={16} className="text-zinc-600" />

          <p className="text-xs leading-5 text-zinc-600">
            Don&apos;t rush. Understand why an answer is correct before
            moving to the next question.
          </p>
        </div>
      </div>
    </main>
  );
}