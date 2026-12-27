"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ProgressIndicator } from "@/components/ui/ProgressIndicator";
import { StatusMessage } from "@/components/ui/StatusMessage";

type Difficulty = "Easy" | "Medium" | "Hard";

type Question = {
  id: number;
  question: string;
  options: string[];
  answer: number;
  explanation: string;
  topic: string;
  difficulty: Difficulty;
};

const questions: Question[] = [
  {
    id: 1,
    question: "What is 25% of 240?",
    options: ["50", "60", "70", "80"],
    answer: 1,
    explanation:
      "25% of 240 = (25 ÷ 100) × 240 = 60.",
    topic: "Percentages",
    difficulty: "Easy",
  },
  {
    id: 2,
    question:
      "A number is increased from 400 to 500. What is the percentage increase?",
    options: ["20%", "25%", "30%", "35%"],
    answer: 1,
    explanation:
      "Increase = 100. Percentage increase = (100 ÷ 400) × 100 = 25%.",
    topic: "Percentages",
    difficulty: "Easy",
  },
  {
    id: 3,
    question:
      "A product marked at ₹1,000 is sold at a 20% discount. What is the selling price?",
    options: ["₹700", "₹750", "₹800", "₹850"],
    answer: 2,
    explanation:
      "Discount = 20% of ₹1,000 = ₹200. Selling price = ₹1,000 − ₹200 = ₹800.",
    topic: "Profit & Loss",
    difficulty: "Easy",
  },
  {
    id: 4,
    question:
      "If 30% of a number is 150, what is the number?",
    options: ["400", "450", "500", "550"],
    answer: 2,
    explanation:
      "30% × Number = 150. Therefore Number = 150 ÷ 0.30 = 500.",
    topic: "Percentages",
    difficulty: "Medium",
  },
  {
    id: 5,
    question:
      "A price is increased by 20% and then decreased by 20%. What is the overall change?",
    options: [
      "No change",
      "4% decrease",
      "4% increase",
      "2% decrease",
    ],
    answer: 1,
    explanation:
      "Take 100 as the original value. After 20% increase it becomes 120. A 20% decrease gives 96. Therefore there is a 4% decrease.",
    topic: "Percentage Change",
    difficulty: "Medium",
  },
  {
    id: 6,
    question:
      "A shopkeeper buys an item for ₹800 and wants a 25% profit. At what price should it be sold?",
    options: ["₹900", "₹950", "₹1,000", "₹1,050"],
    answer: 2,
    explanation:
      "Profit = 25% of ₹800 = ₹200. Selling price = ₹800 + ₹200 = ₹1,000.",
    topic: "Profit & Loss",
    difficulty: "Medium",
  },
  {
    id: 7,
    question:
      "A value is increased by 10% and then by another 20%. What is the total percentage increase?",
    options: ["30%", "32%", "28%", "35%"],
    answer: 1,
    explanation:
      "Using 100 as the starting value: 100 → 110 → 132. Total increase = 32%.",
    topic: "Percentage Change",
    difficulty: "Hard",
  },
  {
    id: 8,
    question:
      "An article is sold for ₹1,440 after a 10% discount. What was its marked price?",
    options: ["₹1,500", "₹1,550", "₹1,600", "₹1,650"],
    answer: 2,
    explanation:
      "After a 10% discount, the selling price is 90% of marked price. Marked price = 1,440 ÷ 0.90 = ₹1,600.",
    topic: "Profit & Loss",
    difficulty: "Hard",
  },
];

const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"];

export default function PracticePage() {
  const [difficulty, setDifficulty] = useState<Difficulty>("Easy");
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [sessionId, setSessionId] = useState<string | null>(null);

  const questionHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const feedbackRef = useRef<HTMLDivElement | null>(null);

  const filteredQuestions = useMemo(
    () => questions.filter((item) => item.difficulty === difficulty),
    [difficulty]
  );

  const question = filteredQuestions[currentQuestion];

  useEffect(() => {
    questionHeadingRef.current?.focus();
  }, [currentQuestion, difficulty]);

  useEffect(() => {
    if (selectedAnswer !== null) {
      feedbackRef.current?.focus();
    }
  }, [selectedAnswer]);

  const changeDifficulty = (newDifficulty: Difficulty) => {
    setDifficulty(newDifficulty);
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setCompleted(false);
    setSessionId(null);
    setSaveError("");
  };

  const selectAnswer = async (index: number) => {
    if (selectedAnswer !== null || saving || !question) return;

    setSelectedAnswer(index);
    const isCorrect = index === question.answer;

    if (isCorrect) {
      setScore((value) => value + 1);
    }

    try {
      const supabase = createClient();

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setSaveError("Your session has expired. Please sign in again.");
        return;
      }

      let activeSessionId = sessionId;

      if (!activeSessionId) {
        const { data: session, error: sessionError } = await supabase
          .from("practice_sessions")
          .insert({
            user_id: user.id,
            difficulty,
            total_questions: filteredQuestions.length,
            correct_answers: 0,
            score: 0,
          })
          .select("id")
          .single();

        if (sessionError) {
          throw sessionError;
        }

        activeSessionId = session.id;
        setSessionId(session.id);
      }

      const { error: answerError } = await supabase
        .from("practice_answers")
        .insert({
          session_id: activeSessionId,
          question_id: question.id,
          topic: question.topic,
          difficulty: question.difficulty,
          selected_answer: index,
          correct_answer: question.answer,
          is_correct: isCorrect,
        });

      if (answerError) {
        throw answerError;
      }
    } catch (error) {
      console.error("Practice answer save error:", error);

      setSaveError(
        "Answer could not be saved. Your practice can continue."
      );
    }
  };

  const finishSession = async () => {
    if (!sessionId) {
      setCompleted(true);
      return;
    }

    setSaving(true);
    setSaveError("");

    try {
      const supabase = createClient();

      const { data: savedAnswers, error: answersError } = await supabase
        .from("practice_answers")
        .select("is_correct")
        .eq("session_id", sessionId);

      if (answersError) {
        throw answersError;
      }

      const correctAnswers =
        savedAnswers?.filter((answer) => answer.is_correct).length ?? 0;

      const finalScore = Math.round(
        (correctAnswers / filteredQuestions.length) * 100
      );

      const { error: sessionError } = await supabase
        .from("practice_sessions")
        .update({
          correct_answers: correctAnswers,
          score: finalScore,
          completed_at: new Date().toISOString(),
        })
        .eq("id", sessionId);

      if (sessionError) {
        throw sessionError;
      }

      setScore(correctAnswers);
      setCompleted(true);
    } catch (error) {
      console.error("Practice session save error:", error);

      setSaveError(
        "Could not finish saving this session. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const nextQuestion = async () => {
    if (selectedAnswer === null) return;

    if (currentQuestion === filteredQuestions.length - 1) {
      await finishSession();
      return;
    }

    setCurrentQuestion((value) => value + 1);
    setSelectedAnswer(null);
  };

  const restart = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setCompleted(false);
    setSessionId(null);
    setSaveError("");
  };

  const accuracy = filteredQuestions.length
    ? Math.round((score / filteredQuestions.length) * 100)
    : 0;

  if (!question && !completed) {
    return null;
  }

  const progressValue = completed
    ? 100
    : ((currentQuestion + 1) / filteredQuestions.length) * 100;

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <div className="mx-auto min-h-screen max-w-6xl px-6 py-8">
        <header className="flex items-center justify-between border-b border-[var(--border)] pb-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 rounded-xl px-2 py-1 text-sm text-[var(--text-secondary)] transition hover:text-[var(--text-primary)]"
          >
            <ArrowLeft size={16} aria-hidden="true" />
            Dashboard
          </Link>

          <div className="flex items-center gap-2">
            <Target size={17} aria-hidden="true" />
            <span className="font-semibold">Practice</span>
          </div>
        </header>

        <section className="py-10" aria-labelledby="practice-title">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
            Practice Arena
          </p>

          <h1 id="practice-title" className="mt-3 text-4xl font-black">
            Sharpen your aptitude.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[var(--text-secondary)]">
            Choose a difficulty and solve placement-style aptitude questions at
            your own pace.
          </p>
        </section>

        <section
          className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
          aria-labelledby="difficulty-heading"
        >
          <h2
            id="difficulty-heading"
            className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]"
          >
            Difficulty
          </h2>

          <div className="mt-5 grid grid-cols-3 gap-3" role="group" aria-label="Choose practice difficulty">
            {difficulties.map((level) => {
              const active = difficulty === level;

              return (
                <button
                  key={level}
                  type="button"
                  onClick={() => changeDifficulty(level)}
                  disabled={saving}
                  aria-pressed={active}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition focus-visible:outline-none ${
                    active
                      ? "border-[var(--brass)] bg-[var(--burgundy)] text-[var(--text-primary)]"
                      : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </section>

        <div className="mt-6" aria-live="polite" aria-atomic="true">
          <ProgressIndicator
            value={progressValue}
            max={100}
            label={completed ? "Practice completed" : "Practice progress"}
          />
        </div>

        {saveError && (
          <div className="mt-4">
            <StatusMessage message={saveError} type="error" />
          </div>
        )}

        {!completed ? (
          <section
            className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]"
            aria-label="Practice question"
          >
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10">
              <div className="flex items-center justify-between gap-4">
                <span className="rounded-lg bg-[var(--surface-elevated)] px-3 py-1.5 text-xs text-[var(--text-secondary)]">
                  {question.topic}
                </span>

                <span className="text-xs text-[var(--text-muted)]" aria-label={`Question ${currentQuestion + 1} of ${filteredQuestions.length}`}>
                  {currentQuestion + 1} / {filteredQuestions.length}
                </span>
              </div>

              <h2
                ref={questionHeadingRef}
                tabIndex={-1}
                className="mt-8 text-2xl font-bold leading-relaxed outline-none sm:text-3xl"
              >
                {question.question}
              </h2>

              <fieldset className="mt-8 space-y-3 border-0 p-0">
                <legend className="sr-only">Choose your answer</legend>

                {question.options.map((option, index) => {
                  const selected = selectedAnswer === index;
                  const correct = index === question.answer;
                  const answered = selectedAnswer !== null;

                  let stateClass =
                    "border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)]";

                  if (answered && correct) {
                    stateClass =
                      "border-[var(--emerald)] bg-[var(--success-muted)]";
                  } else if (selected && !correct) {
                    stateClass =
                      "border-[var(--burgundy)] bg-[var(--burgundy-deep)]";
                  }

                  const status =
                    answered && correct
                      ? "Correct answer"
                      : selected && !correct
                        ? "Your selected answer"
                        : "";

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => void selectAnswer(index)}
                      disabled={answered || saving}
                      aria-pressed={selected}
                      aria-label={`${String.fromCharCode(65 + index)}. ${option}${status ? ` — ${status}` : ""}`}
                      className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition focus-visible:outline-none ${stateClass} disabled:cursor-default`}
                    >
                      <span
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)] text-sm font-bold text-[var(--text-secondary)]"
                        aria-hidden="true"
                      >
                        {String.fromCharCode(65 + index)}
                      </span>

                      <span className="flex-1 text-sm font-medium text-[var(--text-primary)]">
                        {option}
                      </span>

                      {answered && correct && (
                        <CheckCircle2
                          size={18}
                          className="text-[var(--brass)]"
                          aria-hidden="true"
                        />
                      )}

                      {selected && !correct && (
                        <XCircle
                          size={18}
                          className="text-[var(--text-primary)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </fieldset>

              {selectedAnswer !== null && (
                <div
                  ref={feedbackRef}
                  tabIndex={-1}
                  className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 outline-none"
                  aria-live="polite"
                >
                  <p className="text-sm font-semibold">
                    {selectedAnswer === question.answer
                      ? "Correct answer"
                      : "Review this one"}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
                    {question.explanation}
                  </p>
                </div>
              )}

              <div className="mt-8 flex justify-end border-t border-[var(--border)] pt-6">
                <button
                  type="button"
                  onClick={() => void nextQuestion()}
                  disabled={selectedAnswer === null || saving}
                  aria-label={
                    currentQuestion === filteredQuestions.length - 1
                      ? "Finish practice session"
                      : `Go to question ${currentQuestion + 2}`
                  }
                  className="flex items-center gap-2 rounded-xl bg-[var(--burgundy)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--burgundy-deep)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {saving ? (
                    <>
                      <Loader2
                        size={16}
                        className="animate-spin"
                        aria-hidden="true"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      {currentQuestion === filteredQuestions.length - 1
                        ? "Finish"
                        : "Next"}
                      <ArrowRight size={16} aria-hidden="true" />
                    </>
                  )}
                </button>
              </div>
            </div>

            <aside
              className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
              aria-labelledby="session-heading"
            >
              <h2
                id="session-heading"
                className="text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]"
              >
                Session
              </h2>

              <dl className="mt-6 space-y-4">
                <div className="rounded-2xl bg-[var(--surface-elevated)] p-4">
                  <dt className="text-xs text-[var(--text-muted)]">
                    Difficulty
                  </dt>
                  <dd className="mt-1 font-bold">{difficulty}</dd>
                </div>

                <div className="rounded-2xl bg-[var(--surface-elevated)] p-4">
                  <dt className="text-xs text-[var(--text-muted)]">Score</dt>
                  <dd className="mt-1 text-2xl font-black">{score}</dd>
                </div>

                <div className="rounded-2xl bg-[var(--surface-elevated)] p-4">
                  <dt className="text-xs text-[var(--text-muted)]">Progress</dt>
                  <dd className="mt-1 font-mono text-sm text-[var(--text-secondary)]">
                    {currentQuestion + 1} of {filteredQuestions.length}
                  </dd>
                </div>
              </dl>

              <div className="mt-8 border-t border-[var(--border)] pt-6">
                <p className="text-xs leading-5 text-[var(--text-muted)]">
                  Focus on understanding the solution, not just getting the
                  answer right.
                </p>
              </div>
            </aside>
          </section>
        ) : (
          <section
            className="mt-6 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center sm:p-12"
            aria-labelledby="completion-title"
          >
            <div
              className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--brass)] text-[var(--background)]"
              aria-hidden="true"
            >
              <Trophy size={28} />
            </div>

            <p className="mt-7 text-xs font-semibold uppercase tracking-widest text-[var(--text-muted)]">
              Practice complete
            </p>

            <h2 id="completion-title" className="mt-3 text-4xl font-black">
              Session finished.
            </h2>

            <div
              className="mx-auto mt-8 grid max-w-lg grid-cols-2 gap-4"
              aria-label="Practice results"
            >
              <div className="rounded-2xl border border-[var(--border)] p-6">
                <p className="text-xs text-[var(--text-muted)]">Score</p>
                <p className="mt-2 font-mono text-3xl font-black">
                  {score}/{filteredQuestions.length}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border)] p-6">
                <p className="text-xs text-[var(--text-muted)]">Accuracy</p>
                <p className="mt-2 font-mono text-3xl font-black">
                  {accuracy}%
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <button
                type="button"
                onClick={restart}
                className="rounded-xl border border-[var(--border)] px-6 py-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-elevated)]"
              >
                Practice Again
              </button>

              <Link
                href="/dashboard"
                className="flex items-center justify-center gap-2 rounded-xl bg-[var(--burgundy)] px-6 py-3 text-sm font-semibold text-[var(--text-primary)] transition hover:bg-[var(--burgundy-deep)]"
              >
                Dashboard
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
