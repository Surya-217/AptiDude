# AD Source Code

Project: AptiDude - aptitude and placement preparation platform (Next.js 16, React 19, Supabase, Tailwind CSS 4).

> Generated: 2026-10-06 11:08
>
> Excluded: node_modules/, .next/, .kilo/, .git/, package-lock.json, tsconfig.tsbuildinfo, next-env.d.ts (generated), .env.local (secrets), public/*.svg, favicon.ico.

## File Index

- `.gitignore`
- `AGENTS.md`
- `app/assessment/page.tsx`
- `app/assessment/result/page.tsx`
- `app/auth/callback/route.ts`
- `app/auth/confirm/route.ts`
- `app/companies/page.tsx`
- `app/dashboard/page.tsx`
- `app/globals.css`
- `app/layout.tsx`
- `app/learn/page.tsx`
- `app/login/page.tsx`
- `app/mentor/page.tsx`
- `app/onboarding/page.tsx`
- `app/page.tsx`
- `app/practice/page.tsx`
- `app/progress/page.tsx`
- `app/signup/page.tsx`
- `app/train/page.tsx`
- `CLAUDE.md`
- `eslint.config.mjs`
- `lib/readiness.ts`
- `lib/supabase/client.ts`
- `next.config.ts`
- `package.json`
- `postcss.config.mjs`
- `proxy.ts`
- `README.md`
- `tsconfig.json`
- `utils/supabase/server.ts`

---

## `.gitignore`

```
# See https://help.github.com/articles/ignoring-files/ for more about ignoring files.

# dependencies
/node_modules
/.pnp
.pnp.*
.yarn/*
!.yarn/patches
!.yarn/plugins
!.yarn/releases
!.yarn/versions

# testing
/coverage

# next.js
/.next/
/out/

# production
/build

# misc
.DS_Store
*.pem

# debug
npm-debug.log*
yarn-debug.log*
yarn-error.log*
.pnpm-debug.log*

# env files (can opt-in for committing if needed)
.env*

# vercel
.vercel

# typescript
*.tsbuildinfo
next-env.d.ts
```

---

## `AGENTS.md`

```markdown
<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes â€” APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` â€” verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
```

---

## `app/assessment/page.tsx`

```tsx
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, Clock3, Flag, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

type Question = {
  id: number;
  category: string;
  question: string;
  options: string[];
  answer: number;
};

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

const questions: Question[] = [
  {
    id: 1,
    category: "Quantitative Aptitude",
    question: "What is 20% of 250?",
    options: ["25", "40", "50", "60"],
    answer: 2,
  },
  {
    id: 2,
    category: "Quantitative Aptitude",
    question:
      "A product costs â‚¹500 and is sold for â‚¹600. What is the profit percentage?",
    options: ["10%", "15%", "20%", "25%"],
    answer: 2,
  },
  {
    id: 3,
    category: "Logical Reasoning",
    question: "Find the next number: 2, 4, 8, 16, ?",
    options: ["20", "24", "30", "32"],
    answer: 3,
  },
  {
    id: 4,
    category: "Logical Reasoning",
    question:
      "If CAT is coded as DBU, how would DOG be coded using the same pattern?",
    options: ["EPH", "EOH", "DPH", "EPG"],
    answer: 0,
  },
  {
    id: 5,
    category: "Verbal Ability",
    question: "Choose the synonym of 'Rapid'.",
    options: ["Slow", "Quick", "Weak", "Late"],
    answer: 1,
  },
  {
    id: 6,
    category: "Verbal Ability",
    question: "Choose the antonym of 'Ancient'.",
    options: ["Old", "Historic", "Modern", "Traditional"],
    answer: 2,
  },
  {
    id: 7,
    category: "Data Interpretation",
    question:
      "A company sold 200 units in January and 300 units in February. What was the percentage increase?",
    options: ["25%", "40%", "50%", "60%"],
    answer: 2,
  },
  {
    id: 8,
    category: "Data Interpretation",
    question:
      "A table shows 80 students, of which 32 are from the science stream. What percentage are from science?",
    options: ["30%", "35%", "40%", "45%"],
    answer: 2,
  },
  {
    id: 9,
    category: "Quantitative Aptitude",
    question:
      "If a worker completes a job in 10 days, what fraction of the job is completed in one day?",
    options: ["1/5", "1/10", "1/15", "1/20"],
    answer: 1,
  },
  {
    id: 10,
    category: "Logical Reasoning",
    question: "Which number does not belong to the group?",
    options: ["3", "5", "7", "9"],
    answer: 3,
  },
];

const TOTAL_TIME = 10 * 60;

export default function AssessmentPage() {
  const router = useRouter();
  const supabase = createClient();

  const [currentQuestion, setCurrentQuestion] = useState(0);

  const [answers, setAnswers] = useState<number[]>(
    Array(questions.length).fill(-1)
  );

  const [timeLeft, setTimeLeft] = useState(TOTAL_TIME);

  const [showSubmitModal, setShowSubmitModal] = useState(false);

  const [isSubmitted, setIsSubmitted] = useState(false);

  const [isSaving, setIsSaving] = useState(false);

  const answersRef = useRef(answers);
  const hasSubmittedRef = useRef(false);

  const submitAssessment = useCallback(async () => {
    if (hasSubmittedRef.current) {
      return;
    }

    hasSubmittedRef.current = true;
    setIsSaving(true);

    const currentAnswers = answersRef.current;

    try {
      /*
       * 1. Get currently logged-in user
       */
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError) {
        throw new Error(userError.message);
      }

      if (!user) {
        router.replace("/login?redirect=%2Fassessment");
        return;
      }

      /*
       * 2. Calculate correct answers
       */
      const correct = currentAnswers.reduce((total, selected, index) => {
        if (selected === questions[index].answer) {
          return total + 1;
        }

        return total;
      }, 0);

      /*
       * 3. Calculate percentage score
       */
      const score = Math.round((correct / questions.length) * 100);

      /*
       * 4. Calculate category-wise results
       */
      const categoryResults: Record<string, CategoryResult> = {};

      questions.forEach((question, index) => {
        if (!categoryResults[question.category]) {
          categoryResults[question.category] = {
            correct: 0,
            total: 0,
          };
        }

        categoryResults[question.category].total += 1;

        if (currentAnswers[index] === question.answer) {
          categoryResults[question.category].correct += 1;
        }
      });

      /*
       * 5. Create assessment record
       */
      const { data: assessment, error: assessmentError } = await supabase
        .from("assessments")
        .insert({
          user_id: user.id,
          score,
          correct_answers: correct,
          total_questions: questions.length,
          completed_at: new Date().toISOString(),
        })
        .select("id")
        .single();

      if (assessmentError) {
        throw new Error(
          `Failed to save assessment: ${assessmentError.message}`
        );
      }

      /*
       * 6. Prepare individual answer records
       */
      const answerRows = questions.map((question, index) => ({
        assessment_id: assessment.id,
        question_id: question.id,
        category: question.category,
        selected_answer: currentAnswers[index],
        correct_answer: question.answer,
        is_correct: currentAnswers[index] === question.answer,
      }));

      /*
       * 7. Save individual answers
       */
      const { error: answersError } = await supabase
        .from("assessment_answers")
        .insert(answerRows);

      if (answersError) {
        throw new Error(
          `Failed to save assessment answers: ${answersError.message}`
        );
      }

      /*
       * 8. Save result locally for the Result page
       */
      const result: AssessmentResult = {
        score,
        correct,
        total: questions.length,
        categoryResults,
      };

      localStorage.setItem(
        "aptidude-assessment",
        JSON.stringify(result)
      );

      /*
       * 9. Assessment successfully saved
       */
      setIsSubmitted(true);
      setShowSubmitModal(false);

      router.push("/assessment/result");
    } catch (error) {
      console.error("Assessment submission error:", error);

      hasSubmittedRef.current = false;
      setIsSaving(false);

      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong while saving your assessment.";

      alert(message);
    }
  }, [router, supabase]);

  /*
   * Assessment timer
   */
  useEffect(() => {
    if (hasSubmittedRef.current) {
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((previousTime) => {
        if (previousTime <= 1) {
          clearInterval(timer);

          if (!hasSubmittedRef.current) {
            void submitAssessment();
          }

          return 0;
        }

        return previousTime - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [submitAssessment]);

  /*
   * Select answer
   */
  const selectAnswer = (answerIndex: number) => {
    if (hasSubmittedRef.current || isSaving) {
      return;
    }

    const updatedAnswers = [...answersRef.current];

    updatedAnswers[currentQuestion] = answerIndex;

    answersRef.current = updatedAnswers;
    setAnswers(updatedAnswers);
  };

  /*
   * Next question
   */
  const nextQuestion = () => {
    if (
      currentQuestion < questions.length - 1 &&
      !hasSubmittedRef.current &&
      !isSaving
    ) {
      setCurrentQuestion((current) => current + 1);
    }
  };

  /*
   * Previous question
   */
  const previousQuestion = () => {
    if (
      currentQuestion > 0 &&
      !hasSubmittedRef.current &&
      !isSaving
    ) {
      setCurrentQuestion((current) => current - 1);
    }
  };

  /*
   * Go directly to question
   */
  const goToQuestion = (index: number) => {
    if (hasSubmittedRef.current || isSaving) {
      return;
    }

    setCurrentQuestion(index);
  };

  /*
   * Format timer
   */
  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${remainingSeconds
      .toString()
      .padStart(2, "0")}`;
  };

  const question = questions[currentQuestion];

  const answeredCount = answers.filter(
    (answer) => answer !== -1
  ).length;

  const progress =
    ((currentQuestion + 1) / questions.length) * 100;

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-6">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-900 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-black">
              A
            </div>

            <div>
              <p className="font-bold">
                Apti<span className="text-zinc-500">Dude</span>
              </p>

              <p className="text-xs text-zinc-600">
                Initial Assessment
              </p>
            </div>
          </div>

          <div
            className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold ${
              timeLeft <= 60
                ? "border-red-900 text-red-400"
                : "border-zinc-800 text-zinc-300"
            }`}
          >
            <Clock3 size={16} />

            {formatTime(timeLeft)}
          </div>
        </header>

        {/* Progress */}
        <div className="mt-6">
          <div className="mb-2 flex justify-between text-xs text-zinc-600">
            <span>
              Question {currentQuestion + 1} of {questions.length}
            </span>

            <span>{answeredCount} answered</span>
          </div>

          <div className="h-1 overflow-hidden rounded-full bg-zinc-900">
            <div
              className="h-full bg-white transition-all duration-300"
              style={{
                width: `${progress}%`,
              }}
            />
          </div>
        </div>

        {/* Main */}
        <section className="flex flex-1 items-center justify-center py-12">
          <div className="grid w-full gap-8 lg:grid-cols-[1fr_260px]">
            {/* Question Card */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-7 sm:p-10">
              <div className="mb-8">
                <span className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-400">
                  {question.category}
                </span>

                <h1 className="mt-6 text-2xl font-bold leading-relaxed sm:text-3xl">
                  {question.question}
                </h1>
              </div>

              {/* Options */}
              <div className="space-y-3">
                {question.options.map((option, index) => {
                  const selected =
                    answers[currentQuestion] === index;

                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => selectAnswer(index)}
                      disabled={isSubmitted || isSaving}
                      className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${
                        selected
                          ? "border-white bg-white text-black"
                          : "border-zinc-800 bg-zinc-900/30 text-zinc-300 hover:border-zinc-600"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
                          selected
                            ? "bg-black text-white"
                            : "bg-zinc-900 text-zinc-500"
                        }`}
                      >
                        {String.fromCharCode(65 + index)}
                      </span>

                      <span className="text-sm font-medium">
                        {option}
                      </span>

                      {selected && (
                        <CheckCircle2
                          size={18}
                          className="ml-auto"
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Navigation */}
              <div className="mt-8 flex items-center justify-between border-t border-zinc-900 pt-6">
                <button
                  type="button"
                  onClick={previousQuestion}
                  disabled={
                    currentQuestion === 0 ||
                    isSubmitted ||
                    isSaving
                  }
                  className="rounded-xl px-4 py-3 text-sm text-zinc-500 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-20"
                >
                  Previous
                </button>

                {currentQuestion < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={nextQuestion}
                    disabled={isSubmitted || isSaving}
                    className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowSubmitModal(true)}
                    disabled={isSubmitted || isSaving}
                    className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Submit Assessment
                  </button>
                )}
              </div>
            </div>

            {/* Assessment Map */}
            <aside className="h-fit rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-zinc-600">
                    Questions
                  </p>

                  <h2 className="mt-2 font-bold">
                    Assessment Map
                  </h2>
                </div>

                <Flag
                  size={17}
                  className="text-zinc-600"
                />
              </div>

              {/* Question Numbers */}
              <div className="mt-6 grid grid-cols-5 gap-2">
                {questions.map((item, index) => {
                  const answered = answers[index] !== -1;
                  const active = currentQuestion === index;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goToQuestion(index)}
                      disabled={isSubmitted || isSaving}
                      aria-label={`Go to question ${index + 1}`}
                      className={`flex h-10 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                        active
                          ? "border-white bg-white text-black"
                          : answered
                            ? "border-zinc-700 bg-zinc-900 text-zinc-300"
                            : "border-zinc-800 text-zinc-600 hover:border-zinc-600 hover:text-zinc-300"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>

              {/* Legend */}
              <div className="mt-6 space-y-3 border-t border-zinc-900 pt-5">
                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-white" />
                  Current
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
                  Answered
                </div>

                <div className="flex items-center gap-2 text-xs text-zinc-600">
                  <span className="h-2.5 w-2.5 rounded-full border border-zinc-700" />
                  Not answered
                </div>
              </div>

              {/* Completion */}
              <div className="mt-6 rounded-2xl bg-zinc-900/60 p-4">
                <p className="text-xs text-zinc-600">
                  Completion
                </p>

                <p className="mt-2 text-xl font-bold">
                  {answeredCount}/{questions.length}
                </p>
              </div>
            </aside>
          </div>
        </section>
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-6 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-assessment-title"
        >
          <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-zinc-950 p-7 shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                  Submit Assessment
                </p>

                <h2
                  id="submit-assessment-title"
                  className="mt-2 text-2xl font-bold"
                >
                  Are you ready to submit?
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                disabled={isSaving}
                aria-label="Close submit dialog"
                className="rounded-lg p-2 text-zinc-600 transition hover:bg-zinc-900 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Description */}
            <p className="mt-4 text-sm leading-6 text-zinc-500">
              You have answered {answeredCount} of{" "}
              {questions.length} questions. Unanswered questions
              will be counted as incorrect.
            </p>

            {/* Summary */}
            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
                <p className="text-xs text-zinc-600">
                  Answered
                </p>

                <p className="mt-2 text-xl font-bold">
                  {answeredCount}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-4">
                <p className="text-xs text-zinc-600">
                  Remaining
                </p>

                <p className="mt-2 text-xl font-bold">
                  {questions.length - answeredCount}
                </p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="mt-7 flex gap-3">
              <button
                type="button"
                onClick={() => setShowSubmitModal(false)}
                disabled={isSaving}
                className="flex-1 rounded-xl border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Continue Assessment
              </button>

              <button
                type="button"
                onClick={() => void submitAssessment()}
                disabled={isSaving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSaving ? (
                  <>
                    <Loader2
                      size={16}
                      className="animate-spin"
                    />
                    Saving...
                  </>
                ) : (
                  "Submit"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
```

---

## `app/assessment/result/page.tsx`

```tsx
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
                          {categoryResult.total} Â·{" "}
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
```

---

## `app/auth/callback/route.ts`

```ts
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const destination = request.nextUrl.clone();
  destination.pathname = "/onboarding";
  destination.search = "";

  if (!code) {
    destination.pathname = "/login";
    destination.searchParams.set(
      "error",
      "The confirmation link is invalid or has expired."
    );
    return NextResponse.redirect(destination);
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.exchangeCodeForSession(code);

  if (error) {
    destination.pathname = "/login";
    destination.searchParams.set(
      "error",
      "We could not confirm your account. Please request a new confirmation email."
    );
  }

  return NextResponse.redirect(destination);
}
```

---

## `app/auth/confirm/route.ts`

```ts
import { type EmailOtpType } from "@supabase/supabase-js";
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const tokenHash = searchParams.get("token_hash");
  const type = searchParams.get("type") as EmailOtpType | null;

  const redirectUrl = request.nextUrl.clone();

  redirectUrl.pathname = "/dashboard";
  redirectUrl.search = "";

  if (!tokenHash || !type) {
    redirectUrl.pathname = "/login";
    redirectUrl.searchParams.set(
      "error",
      "Invalid confirmation link."
    );

    return NextResponse.redirect(redirectUrl);
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.verifyOtp({
    type,
    token_hash: tokenHash,
  });

  if (error) {
    redirectUrl.pathname = "/login";
    redirectUrl.search = "";
    redirectUrl.searchParams.set(
      "error",
      "Email confirmation failed. Please request a new confirmation email."
    );

    return NextResponse.redirect(redirectUrl);
  }

  return NextResponse.redirect(redirectUrl);
}
```

---

## `app/companies/page.tsx`

```tsx
"use client";

import Link from "next/link";
import {
  ArrowRight,
  BarChart3,
  Brain,
  Building2,
  CheckCircle2,
  Clock3,
  Search,
  Target,
  Trophy,
} from "lucide-react";

const companies = [
  {
    name: "TCS",
    role: "IT Services",
    difficulty: "Beginner Friendly",
    progress: 38,
    questions: 120,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"],
  },
  {
    name: "Infosys",
    role: "IT Services",
    difficulty: "Moderate",
    progress: 24,
    questions: 100,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "Data Interpretation"],
  },
  {
    name: "Wipro",
    role: "IT Services",
    difficulty: "Moderate",
    progress: 12,
    questions: 90,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"],
  },
  {
    name: "Accenture",
    role: "Technology & Consulting",
    difficulty: "Moderate",
    progress: 0,
    questions: 110,
    topics: ["Numerical Ability", "Analytical Reasoning", "English"],
  },
  {
    name: "Cognizant",
    role: "IT Services",
    difficulty: "Moderate",
    progress: 0,
    questions: 95,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "Verbal Ability"],
  },
  {
    name: "Capgemini",
    role: "Technology Services",
    difficulty: "Moderate",
    progress: 0,
    questions: 85,
    topics: ["Quantitative Aptitude", "Logical Reasoning", "English"],
  },
];

const popularTopics = [
  {
    name: "Quantitative Aptitude",
    questions: 340,
  },
  {
    name: "Logical Reasoning",
    questions: 280,
  },
  {
    name: "Verbal Ability",
    questions: 220,
  },
  {
    name: "Data Interpretation",
    questions: 160,
  },
];

export default function CompaniesPage() {
  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto min-h-screen max-w-7xl px-6 py-8">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-900 pb-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-black">
              A
            </div>

            <span className="font-bold">
              Apti<span className="text-zinc-500">Dude</span>
            </span>
          </Link>

          <Link
            href="/dashboard"
            className="text-sm text-zinc-600 transition hover:text-white"
          >
            Dashboard
          </Link>
        </header>

        {/* Hero */}
        <section className="py-12">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
            MNC Preparation
          </p>

          <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">
            Prepare for the companies you want.
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-zinc-500">
            Practice aptitude topics with company-focused preparation
            paths and track how ready you are for each target.
          </p>

          {/* Search */}
          <div className="mt-8 flex max-w-xl items-center gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 px-4 py-3">
            <Search
              size={18}
              className="text-zinc-600"
            />

            <input
              type="text"
              placeholder="Search companies..."
              className="w-full bg-transparent text-sm text-white outline-none placeholder:text-zinc-700"
            />
          </div>
        </section>

        {/* Readiness */}
        <section className="grid gap-4 md:grid-cols-3">

          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
              <Trophy size={18} />
            </div>

            <p className="mt-5 text-xs text-zinc-600">
              Overall readiness
            </p>

            <p className="mt-2 text-3xl font-black">
              62%
            </p>

            <div className="mt-4 h-1.5 rounded-full bg-zinc-900">
              <div className="h-full w-[62%] rounded-full bg-white" />
            </div>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
              <Building2 size={18} />
            </div>

            <p className="mt-5 text-xs text-zinc-600">
              Target companies
            </p>

            <p className="mt-2 text-3xl font-black">
              3
            </p>

            <p className="mt-2 text-xs text-zinc-700">
              TCS, Infosys, Wipro
            </p>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
              <Target size={18} />
            </div>

            <p className="mt-5 text-xs text-zinc-600">
              Questions solved
            </p>

            <p className="mt-2 text-3xl font-black">
              128
            </p>

            <p className="mt-2 text-xs text-zinc-700">
              Across company preparation
            </p>
          </div>

        </section>

        {/* Company List */}
        <section className="mt-10">

          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                Company Paths
              </p>

              <h2 className="mt-2 text-2xl font-bold">
                Choose your target
              </h2>
            </div>

            <span className="text-sm text-zinc-700">
              {companies.length} companies
            </span>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">

            {companies.map((company) => (
              <div
                key={company.name}
                className="group rounded-3xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-700"
              >

                {/* Company heading */}
                <div className="flex items-start justify-between">

                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900">
                      <Building2 size={19} />
                    </div>

                    <div>
                      <h3 className="font-bold">
                        {company.name}
                      </h3>

                      <p className="mt-1 text-xs text-zinc-600">
                        {company.role}
                      </p>
                    </div>
                  </div>

                  {company.progress > 0 && (
                    <CheckCircle2
                      size={17}
                      className="text-zinc-600"
                    />
                  )}

                </div>

                {/* Difficulty */}
                <div className="mt-6 flex items-center gap-4 text-xs text-zinc-600">
                  <span className="flex items-center gap-1.5">
                    <BarChart3 size={14} />
                    {company.difficulty}
                  </span>

                  <span className="flex items-center gap-1.5">
                    <Target size={14} />
                    {company.questions} questions
                  </span>
                </div>

                {/* Topics */}
                <div className="mt-5 flex flex-wrap gap-2">
                  {company.topics.map((topic) => (
                    <span
                      key={topic}
                      className="rounded-lg border border-zinc-900 bg-zinc-900/50 px-2.5 py-1.5 text-[11px] text-zinc-600"
                    >
                      {topic}
                    </span>
                  ))}
                </div>

                {/* Progress */}
                <div className="mt-6">

                  <div className="flex justify-between text-xs">
                    <span className="text-zinc-600">
                      Preparation
                    </span>

                    <span className="text-zinc-500">
                      {company.progress}%
                    </span>
                  </div>

                  <div className="mt-2 h-1.5 rounded-full bg-zinc-900">
                    <div
                      className="h-full rounded-full bg-white transition-all"
                      style={{
                        width: `${company.progress}%`,
                      }}
                    />
                  </div>

                </div>

                {/* CTA */}
                <button
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900 hover:text-white"
                >
                  Prepare for {company.name}
                  <ArrowRight
                    size={16}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </button>

              </div>
            ))}

          </div>
        </section>

        {/* Popular Topics */}
        <section className="mt-10">

          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
              Practice by Topic
            </p>

            <h2 className="mt-2 text-2xl font-bold">
              Popular aptitude areas
            </h2>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">

            {popularTopics.map((topic) => (
              <Link
                key={topic.name}
                href="/practice"
                className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-5 transition hover:border-zinc-700"
              >

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
                  <Brain size={18} />
                </div>

                <h3 className="mt-5 font-semibold">
                  {topic.name}
                </h3>

                <p className="mt-2 text-xs text-zinc-600">
                  {topic.questions} practice questions
                </p>

                <div className="mt-5 flex items-center gap-2 text-xs text-zinc-500">
                  Practice
                  <ArrowRight
                    size={14}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>

              </Link>
            ))}

          </div>
        </section>

        {/* Preparation Tip */}
        <section className="mt-10 rounded-3xl border border-zinc-800 bg-zinc-950 p-7">

          <div className="flex items-start gap-4">

            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-zinc-900">
              <Clock3 size={18} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                Preparation Strategy
              </p>

              <h2 className="mt-2 text-xl font-bold">
                don&apos;t prepare for every company the same way.
              </h2>

              <p className="mt-3 max-w-3xl text-sm leading-6 text-zinc-500">
                Build your fundamentals first, identify the topics
                that matter for your target company, and then
                practice under increasing difficulty.
              </p>
            </div>

          </div>

        </section>

      </div>
    </main>
  );
}
```

---

## `app/dashboard/page.tsx`

```tsx
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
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
        const supabase = createClient();

        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) {
          throw userError;
        }

        if (!user) {
          throw new Error("You must be signed in.");
        }

        const {
          data: assessment,
          error: assessmentError,
        } = await supabase
          .from("assessments")
          .select(
            "id, score, correct_answers, total_questions, completed_at"
          )
          .eq("user_id", user.id)
          .order("completed_at", {
            ascending: false,
          })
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

        const {
          data: answers,
          error: answersError,
        } = await supabase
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

        const categories: CategoryResult[] = Object.entries(
          categoryMap
        )
          .map(([name, category]) => ({
            name,
            correct: category.correct,
            total: category.total,
            score:
              category.total > 0
                ? Math.round(
                    (category.correct / category.total) * 100
                  )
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
              : "Failed to load dashboard."
          );
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const weakestTopic = data.categories[0];

  const placementReadiness = data.score;

  const accuracy =
    data.total > 0
      ? Math.round((data.correct / data.total) * 100)
      : 0;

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

  const nextActionHref = data.hasAssessment
    ? "/learn"
    : "/assessment";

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
              Loading dashboard
            </h1>

            <p className="mt-2 text-sm text-zinc-500">
              Fetching your latest preparation data...
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen bg-[#09090b] text-white">
        <div className="flex min-h-screen items-center justify-center px-6">
          <div className="w-full max-w-md text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-900">
              <Target size={24} />
            </div>

            <h1 className="mt-6 text-3xl font-bold">
              Unable to load dashboard
            </h1>

            <p className="mt-3 text-sm leading-6 text-zinc-500">
              Something went wrong while fetching your
              preparation data.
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

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 border-r border-zinc-900 bg-zinc-950 px-4 py-6 lg:flex lg:flex-col">

          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-3 px-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-black">
              A
            </div>

            <span className="font-bold">
              Apti<span className="text-zinc-500">
                Dude
              </span>
            </span>
          </Link>

          {/* Navigation */}
          <nav className="mt-10 flex-1 space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const active =
                item.label === "Dashboard";

              return (
                <Link
                  key={item.label}
                  href={item.href}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${
                    active
                      ? "bg-zinc-900 text-white"
                      : "text-zinc-600 hover:bg-zinc-900/60 hover:text-zinc-300"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

        </aside>

        {/* Main */}
        <div className="flex min-w-0 flex-1 flex-col">

          {/* Topbar */}
          <header className="flex h-20 items-center justify-between border-b border-zinc-900 px-6 lg:px-8">

            <div className="lg:hidden">
              <Link
                href="/"
                className="flex items-center gap-2"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-sm font-black text-black">
                  A
                </div>

                <span className="font-bold">
                  Apti<span className="text-zinc-500">
                    Dude
                  </span>
                </span>
              </Link>
            </div>

            <div className="hidden lg:block">
              <p className="text-sm text-zinc-600">
                Your preparation command center
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-zinc-800 text-xs font-bold">
                S
              </div>
            </div>
          </header>

          {/* Dashboard */}
          <div className="flex-1 px-6 py-8 lg:px-8">

            <div className="mx-auto max-w-7xl">

              {/* Greeting */}
              <section className="mb-8">
                <p className="text-sm text-zinc-600">
                  {getTodayLabel()}
                </p>

                <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                  {getGreeting()}
                </h1>

                <p className="mt-2 text-zinc-500">
                  Here&apos;s what you should focus on today.
                </p>
              </section>

              {/* Next Best Action */}
              <section className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 sm:p-7">

                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">

                  <div className="flex items-start gap-4">

                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white text-black">
                      <Brain size={21} />
                    </div>

                    <div>
                      <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                        Next Best Action
                      </p>

                      <h2 className="mt-2 text-xl font-bold">
                        {nextActionTitle}
                      </h2>

                      <p className="mt-2 max-w-xl text-sm leading-6 text-zinc-500">
                        {nextActionDescription}
                      </p>
                    </div>
                  </div>

                  <Link
                    href={nextActionHref}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200"
                  >
                    {data.hasAssessment
                      ? "Continue"
                      : "Start Assessment"}

                    <ArrowRight size={17} />
                  </Link>
                </div>
              </section>

              {/* Stats */}
              <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">

                {/* Placement Readiness */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                  <p className="text-xs text-zinc-600">
                    Placement Readiness
                  </p>

                  {data.hasAssessment ? (
                    <>
                      <div className="mt-3 flex items-end gap-2">
                        <span className="text-3xl font-black">
                          {placementReadiness}
                        </span>

                        <span className="mb-1 text-sm text-zinc-700">
                          / 100
                        </span>
                      </div>

                      <div className="mt-4 h-1.5 rounded-full bg-zinc-900">
                        <div
                          className="h-full rounded-full bg-white transition-all duration-700"
                          style={{
                            width: `${placementReadiness}%`,
                          }}
                        />
                      </div>
                    </>
                  ) : (
                    <>
                      <p className="mt-3 text-2xl font-black text-zinc-400">
                        Not assessed
                      </p>

                      <p className="mt-2 text-xs text-zinc-600">
                        Complete your baseline assessment.
                      </p>
                    </>
                  )}
                </div>

                {/* Accuracy */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                  <p className="text-xs text-zinc-600">
                    Accuracy
                  </p>

                  {data.hasAssessment ? (
                    <>
                      <p className="mt-3 text-3xl font-black">
                        {accuracy}%
                      </p>

                      <p className="mt-2 text-xs text-zinc-700">
                        Based on latest assessment
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="mt-3 text-2xl font-black text-zinc-400">
                        Not assessed
                      </p>

                      <p className="mt-2 text-xs text-zinc-600">
                        Take an assessment to measure accuracy.
                      </p>
                    </>
                  )}
                </div>

                {/* Questions */}
                <div className="rounded-2xl border border-zinc-800 bg-zinc-950 p-5">
                  <p className="text-xs text-zinc-600">
                    Questions Solved
                  </p>

                  <p className="mt-3 text-3xl font-black">
                    {data.hasAssessment ? data.total : 0}
                  </p>

                  <p className="mt-2 text-xs text-zinc-700">
                    {data.hasAssessment
                      ? "Latest assessment"
                      : "Start your preparation"}
                  </p>
                </div>
              </section>

              {/* Main Grid */}
              <section className="mt-6 grid gap-6 lg:grid-cols-3">

                {/* Weak Topics */}
                <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6 lg:col-span-2">

                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs uppercase tracking-widest text-zinc-600">
                        Performance
                      </p>

                      <h2 className="mt-2 text-xl font-bold">
                        Weak Topics
                      </h2>
                    </div>

                    <Link
                      href="/progress"
                      className="text-sm text-zinc-500 hover:text-white"
                    >
                      View all
                    </Link>
                  </div>

                  {data.categories.length === 0 ? (
                    <div className="mt-8 rounded-2xl border border-zinc-900 bg-zinc-900/30 p-6">

                      <div className="flex items-start gap-4">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-900">
                          <BarChart3 size={18} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-zinc-300">
                            No performance data yet
                          </p>

                          <p className="mt-2 text-sm leading-6 text-zinc-600">
                            Complete your baseline assessment to
                            identify your strongest and weakest
                            aptitude areas.
                          </p>

                          <Link
                            href="/assessment"
                            className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-zinc-300"
                          >
                            Take Assessment
                            <ArrowRight size={15} />
                          </Link>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-8 space-y-6">
                      {data.categories
                        .slice(0, 3)
                        .map((topic) => (
                          <div key={topic.name}>

                            <div className="mb-2 flex justify-between">
                              <span className="text-sm font-medium text-zinc-300">
                                {topic.name}
                              </span>

                              <span className="text-sm text-zinc-600">
                                {topic.score}%
                              </span>
                            </div>

                            <div className="h-2 rounded-full bg-zinc-900">
                              <div
                                className="h-full rounded-full bg-white transition-all duration-700"
                                style={{
                                  width: `${topic.score}%`,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Company Focus */}
                <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">

                  <p className="text-xs uppercase tracking-widest text-zinc-600">
                    Company Focus
                  </p>

                  <h2 className="mt-2 text-xl font-bold">
                    Explore Companies
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-zinc-500">
                    Explore company-specific aptitude patterns,
                    preparation resources, and placement-focused
                    practice.
                  </p>

                  <div className="mt-6 rounded-2xl bg-zinc-900 p-4">

                    <div className="flex items-center gap-3">
                      <Building2 size={18} />

                      <span className="text-sm font-semibold">
                        Company preparation
                      </span>
                    </div>

                    <p className="mt-3 text-xs leading-5 text-zinc-600">
                      Choose a target company to start focused
                      preparation.
                    </p>
                  </div>

                  <Link
                    href="/companies"
                    className="mt-5 flex items-center justify-center gap-2 rounded-xl border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900"
                  >
                    Explore Companies
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </section>

              {/* Continue Learning */}
              <section className="mt-6 grid gap-6 md:grid-cols-2">

                {/* Learning */}
                <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
                      <BookOpen size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-zinc-600">
                        Continue Learning
                      </p>

                      <h2 className="mt-1 font-bold">
                        Percentages
                      </h2>
                    </div>
                  </div>

                  <div className="mt-6">
                    <p className="text-sm leading-6 text-zinc-500">
                      Build your aptitude fundamentals through
                      structured lessons and practical examples.
                    </p>
                  </div>

                  <Link
                    href="/learn"
                    className="mt-6 flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black"
                  >
                    Continue Learning
                    <Play size={15} />
                  </Link>
                </div>

                {/* Daily Challenge */}
                <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">

                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900">
                      <Trophy size={18} />
                    </div>

                    <div>
                      <p className="text-xs text-zinc-600">
                        Daily Challenge
                      </p>

                      <h2 className="mt-1 font-bold">
                        Aptitude Training
                      </h2>
                    </div>
                  </div>

                  <p className="mt-5 text-sm leading-6 text-zinc-500">
                    Practice aptitude questions and improve your
                    speed, accuracy, and problem-solving skills.
                  </p>

                  <div className="mt-5 flex items-center gap-4 text-xs text-zinc-600">
                    <span>Practice</span>
                    <span>â€¢</span>
                    <span>Track Progress</span>
                  </div>

                  <Link
                    href="/train"
                    className="mt-6 flex items-center justify-center gap-2 rounded-xl border border-zinc-800 px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:bg-zinc-900"
                  >
                    Start Training
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </section>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
```

---

## `app/globals.css`

```css
@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
}

@theme inline {
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);
}

@media (prefers-color-scheme: dark) {
  :root {
    --background: #0a0a0a;
    --foreground: #ededed;
  }
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: Arial, Helvetica, sans-serif;
}
```

---

## `app/layout.tsx`

```tsx
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "AptiDude",
    template: "%s | AptiDude",
  },
  description:
    "A structured aptitude and placement preparation platform for students.",
  applicationName: "AptiDude",
  generator: "Next.js",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
```

---

## `app/learn/page.tsx`

```tsx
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
                  (Change Ã· Original Value) Ã— 100
                </span>
              </p>
            </div>

            {/* Example */}
            <div className="mt-7">
              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                Example
              </p>

              <h3 className="mt-3 text-lg font-semibold">
                A price increases from â‚¹500 to â‚¹600.
                What is the percentage increase?
              </h3>

              <div className="mt-5 space-y-3 text-sm text-zinc-500">
                <p>
                  <span className="text-zinc-300">Step 1:</span>{" "}
                  Change = 600 âˆ’ 500 = â‚¹100
                </p>

                <p>
                  <span className="text-zinc-300">Step 2:</span>{" "}
                  Original value = â‚¹500
                </p>

                <p>
                  <span className="text-zinc-300">Step 3:</span>{" "}
                  Percentage increase = (100 Ã· 500) Ã— 100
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
                Course Complete â€” Try Training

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
                Learn â†’ Train â†’ Master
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
```

---

## `app/login/page.tsx`

```tsx
"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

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

        if (!mounted) {
          return;
        }

        if (session) {
          const redirect = searchParams.get("redirect");

          router.replace(
            redirect && redirect.startsWith("/")
              ? redirect
              : "/onboarding",
          );

          return;
        }
      } catch (error) {
        console.error("Session check error:", error);
      } finally {
        if (mounted) {
          setCheckingSession(false);
        }
      }
    }

    void checkSession();

    return () => {
      mounted = false;
    };
  }, [router, searchParams, supabase]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const { error: signInError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (signInError) {
        throw signInError;
      }

      const redirect = searchParams.get("redirect");

      router.replace(
        redirect && redirect.startsWith("/")
          ? redirect
          : "/onboarding",
      );
    } catch (error) {
      console.error("Login error:", error);

      if (error instanceof Error) {
        setError(error.message);
      } else {
        setError("Unable to sign in. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-6 text-white">
        <div className="text-sm text-white/50">
          Checking session...
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-6 py-10 text-white">
      <div className="w-full max-w-md">
        <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 shadow-2xl">
          <div className="mb-8">
            <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/40">
              AptiDude
            </p>

            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              Welcome back
            </h1>

            <p className="mt-2 text-sm leading-6 text-white/45">
              Sign in to continue your placement preparation.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-medium text-white/70"
              >
                Email
              </label>

              <input
                id="email"
                type="email"
                value={email}
                onChange={(event) =>
                  setEmail(event.target.value)
                }
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-white/25 focus:bg-white/[0.06]"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-white/70"
              >
                Password
              </label>

              <input
                id="password"
                type="password"
                value={password}
                onChange={(event) =>
                  setPassword(event.target.value)
                }
                placeholder="Enter your password"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/25 focus:border-white/25 focus:bg-white/[0.06]"
              />
            </div>

            {error && (
              <div className="rounded-xl border border-red-400/20 bg-red-400/5 px-4 py-3 text-sm leading-5 text-red-300">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-white px-4 py-3 text-sm font-semibold text-black transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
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
        <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-6 text-white">
          <div className="text-sm text-white/50">
            Loading...
          </div>
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
```

---

## `app/mentor/page.tsx`

```tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Brain,
  CheckCircle2,
  Lightbulb,
  Send,
  Sparkles,
  Target,
  User,
  Zap,
} from "lucide-react";

type Message = {
  id: number;
  sender: "dudi" | "user";
  text: string;
};

const suggestions = [
  {
    icon: Lightbulb,
    title: "Explain a concept",
    prompt: "Explain percentage change simply",
  },
  {
    icon: Target,
    title: "Give me a hint",
    prompt: "Give me a hint for my current question",
  },
  {
    icon: CheckCircle2,
    title: "Explain my mistake",
    prompt: "Why was my answer wrong?",
  },
  {
    icon: Zap,
    title: "What should I study?",
    prompt: "What should I practice today?",
  },
];

const responses: Record<string, string> = {
  "Explain percentage change simply":
    "Percentage change tells you how much a value has changed compared with its original value. The formula is: (Change Ã· Original Value) Ã— 100. For example, if â‚¹500 becomes â‚¹600, the increase is â‚¹100, so the percentage increase is 20%.",

  "Give me a hint for my current question":
    "Start by identifying the original value. Then calculate the difference between the original and new value. Don't calculate the final percentage until you have those two numbers.",

  "Why was my answer wrong?":
    "Let's break it down step by step. First identify what the question is asking. Then write down the original value before applying the percentage formula. A common mistake is using the new value as the denominator.",

  "What should I practice today?":
    "Based on the current learning path, I'd recommend strengthening Logical Reasoning and then doing a short Percentage practice session. Aim for accuracy first, then improve your speed.",
};

export default function MentorPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: "dudi",
      text: "Hey! I'm Dudi ðŸ‘‹. I'm here to help you understand aptitude concepts, learn from mistakes, and figure out what to practice next.",
    },
  ]);

  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);

  const sendMessage = (text?: string) => {
    const message = (text ?? input).trim();

    if (!message || isTyping) return;

    const userMessage: Message = {
      id: Date.now(),
      sender: "user",
      text: message,
    };

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setShowSuggestions(false);
    setIsTyping(true);

    setTimeout(() => {
      const matchedResponse =
        responses[message] ??
        "I can help you with aptitude concepts, formulas, question-solving strategies, mistakes, and what to practice next. Try asking me about a specific topic or question.";

      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          sender: "dudi",
          text: matchedResponse,
        },
      ]);

      setIsTyping(false);
    }, 700);
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto flex min-h-screen max-w-7xl flex-col">

        {/* Header */}
        <header className="flex h-20 shrink-0 items-center justify-between border-b border-zinc-900 px-6 lg:px-8">

          <Link
            href="/dashboard"
            className="flex items-center gap-3"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-black">
              A
            </div>

            <span className="font-bold">
              Apti<span className="text-zinc-500">Dude</span>
            </span>
          </Link>

          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm text-zinc-600 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>

        </header>

        {/* Main */}
        <div className="grid min-h-0 flex-1 lg:grid-cols-[280px_1fr]">

          {/* Mentor Sidebar */}
          <aside className="hidden border-r border-zinc-900 p-6 lg:block">

            <div className="flex items-center gap-3">

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-black">
                <Brain size={22} />
              </div>

              <div>
                <p className="font-bold">Dudi</p>
                <p className="text-xs text-zinc-600">
                  Your AI aptitude mentor
                </p>
              </div>

            </div>

            <div className="mt-8 rounded-2xl border border-zinc-800 bg-zinc-950 p-5">

              <div className="flex items-center gap-2">
                <Sparkles size={15} />
                <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                  Mentor focus
                </p>
              </div>

              <p className="mt-4 text-sm leading-6 text-zinc-500">
                Learn concepts, understand mistakes, improve
                problem-solving, and prepare smarter.
              </p>

            </div>

            <div className="mt-6">

              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-700">
                Quick actions
              </p>

              <div className="mt-3 space-y-2">

                <button
                  onClick={() =>
                    sendMessage("Explain percentage change simply")
                  }
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-white"
                >
                  <Lightbulb size={16} />
                  Explain a concept
                </button>

                <button
                  onClick={() =>
                    sendMessage("Give me a hint for my current question")
                  }
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-white"
                >
                  <Target size={16} />
                  Give me a hint
                </button>

                <button
                  onClick={() =>
                    sendMessage("Why was my answer wrong?")
                  }
                  className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm text-zinc-500 transition hover:bg-zinc-900 hover:text-white"
                >
                  <CheckCircle2 size={16} />
                  Explain my mistake
                </button>

              </div>

            </div>

          </aside>

          {/* Chat */}
          <section className="flex min-h-0 flex-1 flex-col">

            {/* Chat Header */}
            <div className="border-b border-zinc-900 px-6 py-5">

              <div className="flex items-center gap-3 lg:hidden">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-black">
                  <Brain size={18} />
                </div>

                <div>
                  <p className="font-bold">Dudi</p>
                  <p className="text-xs text-zinc-600">
                    AI aptitude mentor
                  </p>
                </div>

              </div>

              <div className="hidden lg:block">
                <p className="text-xs uppercase tracking-widest text-zinc-600">
                  AI Mentor
                </p>

                <h1 className="mt-1 text-xl font-bold">
                  Ask Dudi anything about aptitude.
                </h1>
              </div>

            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-8">

              <div className="mx-auto max-w-3xl space-y-6">

                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex gap-3 ${
                      message.sender === "user"
                        ? "justify-end"
                        : "justify-start"
                    }`}
                  >

                    {message.sender === "dudi" && (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-black">
                        <Brain size={16} />
                      </div>
                    )}

                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        message.sender === "user"
                          ? "bg-white text-black"
                          : "border border-zinc-800 bg-zinc-950 text-zinc-400"
                      }`}
                    >
                      <p className="text-sm leading-6">
                        {message.text}
                      </p>
                    </div>

                    {message.sender === "user" && (
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-800">
                        <User size={16} />
                      </div>
                    )}

                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-3">

                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-black">
                      <Brain size={16} />
                    </div>

                    <div className="rounded-2xl border border-zinc-800 bg-zinc-950 px-5 py-3">
                      <div className="flex gap-1">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500" />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500 [animation-delay:150ms]" />
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-zinc-500 [animation-delay:300ms]" />
                      </div>
                    </div>

                  </div>
                )}

                {/* Suggestions */}
                {showSuggestions && (
                  <div className="pt-4">

                    <p className="mb-3 text-xs text-zinc-700">
                      Try asking Dudi
                    </p>

                    <div className="grid gap-3 sm:grid-cols-2">

                      {suggestions.map((suggestion) => {
                        const Icon = suggestion.icon;

                        return (
                          <button
                            key={suggestion.title}
                            onClick={() =>
                              sendMessage(suggestion.prompt)
                            }
                            className="group flex items-start gap-3 rounded-2xl border border-zinc-900 bg-zinc-950 p-4 text-left transition hover:border-zinc-700"
                          >

                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-900">
                              <Icon size={16} />
                            </div>

                            <div>
                              <p className="text-sm font-semibold">
                                {suggestion.title}
                              </p>

                              <p className="mt-1 text-xs leading-5 text-zinc-700">
                                {suggestion.prompt}
                              </p>
                            </div>

                            <ArrowRight
                              size={15}
                              className="ml-auto mt-1 text-zinc-700 transition group-hover:translate-x-1 group-hover:text-zinc-400"
                            />

                          </button>
                        );
                      })}

                    </div>

                  </div>
                )}

              </div>
            </div>

            {/* Input */}
            <div className="border-t border-zinc-900 px-6 py-5">

              <div className="mx-auto max-w-3xl">

                <div className="flex items-end gap-3 rounded-2xl border border-zinc-800 bg-zinc-950 p-2 focus-within:border-zinc-600">

                  <textarea
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.shiftKey
                      ) {
                        event.preventDefault();
                        sendMessage();
                      }
                    }}
                    rows={1}
                    placeholder="Ask Dudi about aptitude..."
                    className="max-h-32 min-h-11 flex-1 resize-none bg-transparent px-3 py-3 text-sm text-white outline-none placeholder:text-zinc-700"
                  />

                  <button
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || isTyping}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <Send size={17} />
                  </button>

                </div>

                <p className="mt-2 text-center text-[11px] text-zinc-800">
                  Dudi is currently running in demo mode.
                </p>

              </div>

            </div>

          </section>

        </div>

      </div>
    </main>
  );
}
```

---

## `app/onboarding/page.tsx`

```tsx
"use client";

import { FormEvent, useEffect, useState } from "react";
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

const goals = [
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
  "2â€“4 weeks",
  "1â€“3 months",
  "3+ months",
];

export default function OnboardingPage() {
  const router = useRouter();
  const supabase = createClient();

  const [step, setStep] = useState(1);
  const [goal, setGoal] = useState("");
  const [selectedCompany, setSelectedCompany] = useState("");
  const [time, setTime] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const totalSteps = 3;

  /*
   * Check the user's existing account state.
   *
   * Returning user:
   *   Assessment exists â†’ Dashboard
   *
   * New user:
   *   No assessment â†’ Continue onboarding
   */
  useEffect(() => {
    let mounted = true;

    const checkUserState = async () => {
      try {
        setError("");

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

        /*
         * Check whether this user has already completed
         * an assessment.
         */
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

        /*
         * Returning user:
         * Assessment already exists.
         */
        if (assessment) {
          router.replace("/dashboard");
          return;
        }

        /*
         * No assessment yet.
         *
         * Load existing profile data if available.
         * This prevents the user from having to enter
         * the same onboarding information again.
         */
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

          /*
           * If onboarding is already complete but the user
           * somehow has no assessment yet, go directly to it.
           */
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

      /*
       * Double-check assessment status before starting
       * a new assessment.
       *
       * This prevents duplicate assessments if the user
       * reaches this page again.
       */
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

      /*
       * Save onboarding information.
       */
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

            target_role:
              selectedGoal?.role || goal,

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

      /*
       * Profile saved successfully.
       *
       * No assessment exists yet, so this is a new user.
       */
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

  /*
   * Loading state
   */
  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#09090b] text-white">
        <div className="flex flex-col items-center gap-4">
          <Loader2
            size={24}
            className="animate-spin text-zinc-400"
          />

          <p className="text-sm text-zinc-600">
            Loading your profile...
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-6 py-8">

        {/* Header */}
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white font-black text-black">
              A
            </div>

            <span className="font-bold">
              Apti<span className="text-zinc-500">Dude</span>
            </span>
          </div>

          <span className="text-sm text-zinc-600">
            Step {step} of {totalSteps}
          </span>
        </header>

        {/* Progress */}
        <div className="mt-8 h-1 overflow-hidden rounded-full bg-zinc-900">
          <div
            className="h-full rounded-full bg-white transition-all duration-500"
            style={{
              width: `${(step / totalSteps) * 100}%`,
            }}
          />
        </div>

        {/* Error */}
        {error && (
          <div
            role="alert"
            className="mt-6 rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm leading-6 text-red-400"
          >
            {error}
          </div>
        )}

        {/* Content */}
        <section className="flex flex-1 items-center justify-center py-16">
          <div className="w-full">

            {/* STEP 1 */}
            {step === 1 && (
              <div>
                <div className="mb-10 text-center">
                  <p className="text-sm font-semibold uppercase tracking-widest text-zinc-600">
                    Let&apos;s personalize your journey
                  </p>

                  <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
                    What&apos;s your main goal?
                  </h1>

                  <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-zinc-500">
                    Choose the goal that best matches what you want
                    to achieve with AptiDude.
                  </p>
                </div>

                <div className="grid gap-4">
                  {goals.map((item) => {
                    const Icon = item.icon;
                    const selected = goal === item.title;

                    return (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => {
                          setGoal(item.title);
                          setError("");
                        }}
                        className={`flex items-center gap-5 rounded-2xl border p-5 text-left transition ${
                          selected
                            ? "border-white bg-white/[0.06]"
                            : "border-zinc-800 bg-zinc-950 hover:border-zinc-600"
                        }`}
                      >
                        <div
                          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                            selected
                              ? "bg-white text-black"
                              : "bg-zinc-900"
                          }`}
                        >
                          <Icon size={21} />
                        </div>

                        <div className="flex-1">
                          <h2 className="font-semibold">
                            {item.title}
                          </h2>

                          <p className="mt-1 text-sm text-zinc-500">
                            {item.description}
                          </p>
                        </div>

                        {selected && (
                          <CheckCircle2
                            size={20}
                            className="shrink-0 text-white"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div>
                <div className="mb-10 text-center">
                  <p className="text-sm font-semibold uppercase tracking-widest text-zinc-600">
                    Target company
                  </p>

                  <h1 className="mt-3 text-3xl font-bold sm:text-4xl">
                    Where do you want to prepare?
                  </h1>

                  <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-zinc-500">
                    Select the company you want to focus on first.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {companies.map((company) => {
                    const selected =
                      selectedCompany === company;

                    return (
                      <button
                        key={company}
                        type="button"
                        onClick={() => {
                          setSelectedCompany(company);
                          setError("");
                        }}
                        className={`rounded-2xl border px-5 py-6 font-semibold transition ${
                          selected
                            ? "border-white bg-white text-black"
                            : "border-zinc-800 bg-zinc-950 text-zinc-300 hover:border-zinc-600"
                        }`}
                      >
                        {company}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div>
                <div className="mb-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-zinc-800 bg-zinc-950">
                    <Clock3 size={20} />
                  </div>

                  <h1 className="mt-6 text-3xl font-bold sm:text-4xl">
                    How much time do you have?
                  </h1>

                  <p className="mx-auto mt-4 max-w-lg text-sm leading-6 text-zinc-500">
                    We&apos;ll use this to shape your preparation
                    roadmap.
                  </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {preparationTimes.map((item) => {
                    const selected = time === item;

                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => {
                          setTime(item);
                          setError("");
                        }}
                        className={`rounded-2xl border p-6 text-left transition ${
                          selected
                            ? "border-white bg-white/[0.06]"
                            : "border-zinc-800 bg-zinc-950 hover:border-zinc-600"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-semibold">
                            {item}
                          </p>

                          {selected && (
                            <CheckCircle2
                              size={19}
                              className="text-white"
                            />
                          )}
                        </div>

                        <p className="mt-2 text-sm text-zinc-600">
                          {selected
                            ? "Selected"
                            : "Use this for your preparation plan"}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Footer Controls */}
        <form
          onSubmit={handleSubmit}
          className="flex items-center justify-between border-t border-zinc-900 pt-6"
        >
          <button
            type="button"
            onClick={previousStep}
            disabled={step === 1 || saving}
            className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm text-zinc-500 transition hover:text-white disabled:cursor-not-allowed disabled:opacity-20"
          >
            <ArrowLeft size={17} />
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
            className="flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-30"
          >
            {saving ? (
              <>
                <Loader2
                  size={17}
                  className="animate-spin"
                />
                Saving...
              </>
            ) : (
              <>
                {step === totalSteps
                  ? "Start Assessment"
                  : "Continue"}

                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
```

---

## `app/page.tsx`

```tsx
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Brain,
  ChartNoAxesCombined,
  Target,
  Trophy,
} from "lucide-react";

const features = [
  {
    icon: Brain,
    title: "Learn Smarter",
    description:
      "Understand concepts, formulas, shortcuts, and examples.",
  },
  {
    icon: Target,
    title: "Train Your Skills",
    description:
      "Reinforce concepts through focused interactive challenges.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Know Your Weakness",
    description:
      "Track accuracy, speed, consistency, and topic mastery.",
  },
  {
    icon: Trophy,
    title: "Get Placement Ready",
    description:
      "Prepare with company-focused practice and mock tests.",
  },
];

const learningLoop = [
  "Learn",
  "Train",
  "Practice",
  "Analyze",
  "Improve",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      {/* Navbar */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white font-black text-black">
            A
          </div>

          <span className="text-xl font-bold tracking-tight">
            Apti<span className="text-zinc-400">Dude</span>
          </span>
        </Link>

        <div className="hidden items-center gap-8 text-sm text-zinc-400 md:flex">
          <a
            href="#features"
            className="transition hover:text-white"
          >
            Features
          </a>

          <a
            href="#how-it-works"
            className="transition hover:text-white"
          >
            How it works
          </a>
        </div>

        {/* Sign In */}
        <Link
          href="/login"
          className="rounded-xl border border-zinc-700 px-5 py-2.5 text-sm font-medium transition hover:border-zinc-500 hover:bg-zinc-900"
        >
          Sign In
        </Link>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute left-1/2 top-20 -z-0 h-96 w-96 -translate-x-1/2 rounded-full bg-white/[0.04] blur-3xl" />

        <div className="relative mx-auto max-w-5xl px-6 pb-24 pt-20 text-center lg:pt-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Badge */}
            <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/70 px-4 py-2 text-sm text-zinc-300">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              Your Personal Placement Mentor
            </div>

            {/* Heading */}
            <h1 className="mx-auto max-w-4xl text-5xl font-black tracking-tight sm:text-6xl lg:text-7xl">
              Prepare smarter.
              <br />
              <span className="text-zinc-500">
                Crack placements.
              </span>
            </h1>

            {/* Description */}
            <p className="mx-auto mt-7 max-w-2xl text-lg leading-8 text-zinc-400">
              Learn aptitude concepts, train your skills, practice
              real questions, understand your weaknesses, and build
              your path toward placement readiness.
            </p>

            {/* Hero Buttons */}
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/assessment"
                className="group flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-black transition hover:bg-zinc-200"
              >
                Get Started

                <ArrowRight
                  size={18}
                  className="transition-transform group-hover:translate-x-1"
                />
              </Link>

              <Link
                href="/dashboard"
                className="rounded-xl border border-zinc-700 px-6 py-3.5 font-semibold text-zinc-200 transition hover:bg-zinc-900"
              >
                Explore AptiDude
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Learning Loop */}
      <section
        id="how-it-works"
        className="border-y border-zinc-900 bg-zinc-950/70"
      >
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="mb-12 text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
              The AptiDude Learning Loop
            </p>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              From learning to placement readiness.
            </h2>
          </div>

          <div className="grid gap-4 md:grid-cols-5">
            {learningLoop.map((item, index) => (
              <motion.div
                key={item}
                initial={{
                  opacity: 0,
                  y: 15,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  delay: index * 0.08,
                }}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6 text-center transition hover:border-zinc-600"
              >
                <div className="mb-4 text-xs font-bold text-zinc-600">
                  0{index + 1}
                </div>

                <h3 className="text-lg font-bold">
                  {item}
                </h3>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section
        id="features"
        className="mx-auto max-w-7xl px-6 py-24 lg:px-8"
      >
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
            Everything in one place
          </p>

          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
            Your preparation has a direction.
          </h2>

          <p className="mt-4 leading-7 text-zinc-400">
            AptiDude is designed as a guided preparation ecosystem
            rather than just another question bank.
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                initial={{
                  opacity: 0,
                  y: 20,
                }}
                whileInView={{
                  opacity: 1,
                  y: 0,
                }}
                viewport={{
                  once: true,
                }}
                transition={{
                  delay: index * 0.08,
                }}
                className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:-translate-y-1 hover:border-zinc-600"
              >
                <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-xl bg-zinc-900">
                  <Icon size={21} />
                </div>

                <h3 className="font-bold">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-zinc-500">
                  {feature.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Product Flow */}
      <section className="border-y border-zinc-900 bg-zinc-950/50">
        <div className="mx-auto max-w-6xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-zinc-500">
              One preparation system
            </p>

            <h2 className="mt-3 text-3xl font-bold sm:text-4xl">
              Learn. Practice. Improve.
            </h2>

            <p className="mt-4 leading-7 text-zinc-500">
              AptiDude brings learning, practice, company preparation,
              analytics, and AI mentoring into one continuous journey.
            </p>
          </div>

          <div className="mt-12 grid gap-4 md:grid-cols-4">
            {/* Assessment */}
            <Link
              href="/assessment"
              className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-600"
            >
              <p className="text-xs font-bold text-zinc-700">
                01
              </p>

              <h3 className="mt-5 font-bold">
                Assessment
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Discover your current aptitude level.
              </p>

              <ArrowRight
                size={16}
                className="mt-6 text-zinc-700 transition-transform group-hover:translate-x-1"
              />
            </Link>

            {/* Practice */}
            <Link
              href="/practice"
              className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-600"
            >
              <p className="text-xs font-bold text-zinc-700">
                02
              </p>

              <h3 className="mt-5 font-bold">
                Practice
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Solve questions and improve your accuracy.
              </p>

              <ArrowRight
                size={16}
                className="mt-6 text-zinc-700 transition-transform group-hover:translate-x-1"
              />
            </Link>

            {/* Companies */}
            <Link
              href="/companies"
              className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-600"
            >
              <p className="text-xs font-bold text-zinc-700">
                03
              </p>

              <h3 className="mt-5 font-bold">
                MNC Preparation
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Prepare for company-focused aptitude rounds.
              </p>

              <ArrowRight
                size={16}
                className="mt-6 text-zinc-700 transition-transform group-hover:translate-x-1"
              />
            </Link>

            {/* Mentor */}
            <Link
              href="/mentor"
              className="group rounded-2xl border border-zinc-800 bg-zinc-950 p-6 transition hover:border-zinc-600"
            >
              <p className="text-xs font-bold text-zinc-700">
                04
              </p>

              <h3 className="mt-5 font-bold">
                Ask Dudi
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-600">
                Get help from your personal AI aptitude mentor.
              </p>

              <ArrowRight
                size={16}
                className="mt-6 text-zinc-700 transition-transform group-hover:translate-x-1"
              />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-5xl rounded-3xl border border-zinc-800 bg-zinc-950 px-6 py-16 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-black">
            <Brain size={22} />
          </div>

          <h2 className="mt-6 text-3xl font-bold sm:text-4xl">
            Stop wondering what to practice next.
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-zinc-500">
            Start building a preparation path that understands
            your progress.
          </p>

          <Link
            href="/assessment"
            className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3.5 font-semibold text-black transition hover:bg-zinc-200"
          >
            Start Your Journey

            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-zinc-900 px-6 py-8 text-center text-sm text-zinc-600">
        Â© 2026 AptiDude. Your Personal Placement Mentor.
      </footer>
    </main>
  );
}
```

---

## `app/practice/page.tsx`

```tsx
"use client";

import { useMemo, useState } from "react";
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
      "25% of 240 = (25 Ã· 100) Ã— 240 = 60.",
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
      "Increase = 100. Percentage increase = (100 Ã· 400) Ã— 100 = 25%.",
    topic: "Percentages",
    difficulty: "Easy",
  },
  {
    id: 3,
    question:
      "A product marked at â‚¹1,000 is sold at a 20% discount. What is the selling price?",
    options: ["â‚¹700", "â‚¹750", "â‚¹800", "â‚¹850"],
    answer: 2,
    explanation:
      "Discount = 20% of â‚¹1,000 = â‚¹200. Selling price = â‚¹1,000 âˆ’ â‚¹200 = â‚¹800.",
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
      "30% Ã— Number = 150. Therefore Number = 150 Ã· 0.30 = 500.",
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
      "A shopkeeper buys an item for â‚¹800 and wants a 25% profit. At what price should it be sold?",
    options: ["â‚¹900", "â‚¹950", "â‚¹1,000", "â‚¹1,050"],
    answer: 2,
    explanation:
      "Profit = 25% of â‚¹800 = â‚¹200. Selling price = â‚¹800 + â‚¹200 = â‚¹1,000.",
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
      "Using 100 as the starting value: 100 â†’ 110 â†’ 132. Total increase = 32%.",
    topic: "Percentage Change",
    difficulty: "Hard",
  },
  {
    id: 8,
    question:
      "An article is sold for â‚¹1,440 after a 10% discount. What was its marked price?",
    options: ["â‚¹1,500", "â‚¹1,550", "â‚¹1,600", "â‚¹1,650"],
    answer: 2,
    explanation:
      "After a 10% discount, the selling price is 90% of marked price. Marked price = 1,440 Ã· 0.90 = â‚¹1,600.",
    topic: "Profit & Loss",
    difficulty: "Hard",
  },
];

const difficulties: Difficulty[] = ["Easy", "Medium", "Hard"];

export default function PracticePage() {
  const [difficulty, setDifficulty] =
    useState<Difficulty>("Easy");

  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] =
    useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const [sessionId, setSessionId] = useState<string | null>(
    null
  );

  const filteredQuestions = useMemo(
    () =>
      questions.filter(
        (question) => question.difficulty === difficulty
      ),
    [difficulty]
  );

  const question = filteredQuestions[currentQuestion];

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
    if (selectedAnswer !== null || saving) return;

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
        setSaveError(
          "Your session has expired. Please sign in again."
        );
        return;
      }

      let activeSessionId = sessionId;

      /*
       * Create the practice session when the first
       * question is answered.
       */
      if (!activeSessionId) {
        const { data: session, error: sessionError } =
          await supabase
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

      /*
       * Save this individual answer.
       */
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

      /*
       * score state updates are asynchronous.
       * Calculate the final score directly from
       * the saved answers instead.
       */
      const { data: savedAnswers, error: answersError } =
        await supabase
          .from("practice_answers")
          .select("is_correct")
          .eq("session_id", sessionId);

      if (answersError) {
        throw answersError;
      }

      const correctAnswers =
        savedAnswers?.filter(
          (answer) => answer.is_correct
        ).length ?? 0;

      const finalScore = Math.round(
        (correctAnswers / filteredQuestions.length) * 100
      );

      /*
       * Update the completed session.
       */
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
    ? Math.round(
        (score / filteredQuestions.length) * 100
      )
    : 0;

  if (!question && !completed) {
    return null;
  }

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto min-h-screen max-w-6xl px-6 py-8">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-zinc-900 pb-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-2 text-sm text-zinc-600 transition hover:text-white"
          >
            <ArrowLeft size={16} />
            Dashboard
          </Link>

          <div className="flex items-center gap-2">
            <Target size={17} />
            <span className="font-semibold">
              Practice
            </span>
          </div>
        </header>

        {/* Intro */}
        <section className="py-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
            Practice Arena
          </p>

          <h1 className="mt-3 text-4xl font-black">
            Sharpen your aptitude.
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-zinc-500">
            Choose a difficulty and solve placement-style
            aptitude questions at your own pace.
          </p>
        </section>

        {/* Difficulty */}
        <section className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">
          <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
            Difficulty
          </p>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {difficulties.map((level) => {
              const active = difficulty === level;

              return (
                <button
                  key={level}
                  onClick={() =>
                    changeDifficulty(level)
                  }
                  disabled={saving}
                  className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                    active
                      ? "border-white bg-white text-black"
                      : "border-zinc-800 text-zinc-500 hover:border-zinc-600 hover:text-zinc-300"
                  }`}
                >
                  {level}
                </button>
              );
            })}
          </div>
        </section>

        {/* Save Error */}
        {saveError && (
          <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-3 text-sm text-red-400">
            {saveError}
          </div>
        )}

        {!completed ? (
          <section className="mt-6 grid gap-6 lg:grid-cols-[1fr_280px]">

            {/* Question */}
            <div className="rounded-3xl border border-zinc-800 bg-zinc-950 p-7 sm:p-10">

              <div className="flex items-center justify-between">
                <span className="rounded-lg bg-zinc-900 px-3 py-1.5 text-xs text-zinc-500">
                  {question.topic}
                </span>

                <span className="text-xs text-zinc-600">
                  {currentQuestion + 1} /{" "}
                  {filteredQuestions.length}
                </span>
              </div>

              <h2 className="mt-8 text-2xl font-bold leading-relaxed sm:text-3xl">
                {question.question}
              </h2>

              {/* Options */}
              <div className="mt-8 space-y-3">
                {question.options.map(
                  (option, index) => {
                    const selected =
                      selectedAnswer === index;

                    const correct =
                      index === question.answer;

                    let style =
                      "border-zinc-800 bg-zinc-900/30 hover:border-zinc-600";

                    if (
                      selected &&
                      correct
                    ) {
                      style =
                        "border-emerald-500/50 bg-emerald-500/10";
                    }

                    if (
                      selected &&
                      !correct
                    ) {
                      style =
                        "border-red-500/50 bg-red-500/10";
                    }

                    if (
                      selectedAnswer !== null &&
                      correct &&
                      !selected
                    ) {
                      style =
                        "border-emerald-500/50 bg-emerald-500/10";
                    }

                    return (
                      <button
                        key={option}
                        onClick={() =>
                          selectAnswer(index)
                        }
                        disabled={
                          selectedAnswer !== null ||
                          saving
                        }
                        className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition ${style}`}
                      >
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-sm font-bold text-zinc-500">
                          {String.fromCharCode(
                            65 + index
                          )}
                        </span>

                        <span className="flex-1 text-sm font-medium text-zinc-300">
                          {option}
                        </span>

                        {selectedAnswer !== null &&
                          correct && (
                            <CheckCircle2
                              size={18}
                              className="text-emerald-400"
                            />
                          )}

                        {selected &&
                          !correct && (
                            <XCircle
                              size={18}
                              className="text-red-400"
                            />
                          )}
                      </button>
                    );
                  }
                )}
              </div>

              {/* Explanation */}
              {selectedAnswer !== null && (
                <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900/40 p-5">
                  <p className="text-sm font-semibold">
                    {selectedAnswer ===
                    question.answer
                      ? "Correct answer"
                      : "Review this one"}
                  </p>

                  <p className="mt-2 text-sm leading-6 text-zinc-500">
                    {question.explanation}
                  </p>
                </div>
              )}

              {/* Navigation */}
              <div className="mt-8 flex justify-end border-t border-zinc-900 pt-6">
                <button
                  onClick={nextQuestion}
                  disabled={
                    selectedAnswer === null ||
                    saving
                  }
                  className="flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  {saving ? (
                    <>
                      <Loader2
                        size={16}
                        className="animate-spin"
                      />
                      Saving...
                    </>
                  ) : (
                    <>
                      {currentQuestion ===
                      filteredQuestions.length - 1
                        ? "Finish"
                        : "Next"}

                      <ArrowRight size={16} />
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="rounded-3xl border border-zinc-800 bg-zinc-950 p-6">

              <p className="text-xs font-semibold uppercase tracking-widest text-zinc-600">
                Session
              </p>

              <div className="mt-6 space-y-4">

                <div className="rounded-2xl bg-zinc-900/60 p-4">
                  <p className="text-xs text-zinc-600">
                    Difficulty
                  </p>

                  <p className="mt-1 font-bold">
                    {difficulty}
                  </p>
                </div>

                <div className="rounded-2xl bg-zinc-900/60 p-4">
                  <p className="text-xs text-zinc-600">
                    Score
                  </p>

                  <p className="mt-1 text-2xl font-black">
                    {score}
                  </p>
                </div>

                <div className="rounded-2xl bg-zinc-900/60 p-4">
                  <p className="text-xs text-zinc-600">
                    Progress
                  </p>

                  <div className="mt-3 h-1.5 rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-white transition-all"
                      style={{
                        width: `${
                          ((currentQuestion + 1) /
                            filteredQuestions.length) *
                          100
                        }%`,
                      }}
                    />
                  </div>
                </div>

              </div>

              <div className="mt-8 border-t border-zinc-900 pt-6">
                <p className="text-xs leading-5 text-zinc-700">
                  Focus on understanding the solution,
                  not just getting the answer right.
                </p>
              </div>
            </aside>
          </section>
        ) : (
          /* Completion */
          <section className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-950 p-8 text-center sm:p-12">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-black">
              <Trophy size={28} />
            </div>

            <p className="mt-7 text-xs font-semibold uppercase tracking-widest text-zinc-600">
              Practice complete
            </p>

            <h2 className="mt-3 text-4xl font-black">
              Session finished.
            </h2>

            <div className="mx-auto mt-8 grid max-w-lg grid-cols-2 gap-4">

              <div className="rounded-2xl border border-zinc-800 p-6">
                <p className="text-xs text-zinc-600">
                  Score
                </p>

                <p className="mt-2 text-3xl font-black">
                  {score}/
                  {filteredQuestions.length}
                </p>
              </div>

              <div className="rounded-2xl border border-zinc-800 p-6">
                <p className="text-xs text-zinc-600">
                  Accuracy
                </p>

                <p className="mt-2 text-3xl font-black">
                  {accuracy}%
                </p>
              </div>

            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">

              <button
                onClick={restart}
                className="rounded-xl border border-zinc-800 px-6 py-3 text-sm font-semibold text-zinc-300 hover:bg-zinc-900"
              >
                Practice Again
              </button>

              <Link
                href="/dashboard"
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black hover:bg-zinc-200"
              >
                Dashboard
                <ArrowRight size={16} />
              </Link>

            </div>

          </section>
        )}
      </div>
    </main>
  );
}
```

---

## `app/progress/page.tsx`

```tsx
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock3,
  Target,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { calculateReadiness } from "@/lib/readiness";

type Assessment = {
  id: string;
  score: number;
  correct_answers: number;
  total_questions: number;
  completed_at: string;
};

type AssessmentAnswer = {
  assessment_id: string;
  category: string;
  is_correct: boolean;
};

type LearningProgress = {
  topic: string;
  lessons_completed: number;
  total_lessons: number;
  mastery_score: number;
};

type PracticeSession = {
  id: string;
  difficulty: string;
  total_questions: number;
  correct_answers: number;
  score: number;
  completed_at: string | null;
};

export default function ProgressPage() {
  const router = useRouter();
  const supabase = useMemo(() => createClient(), []);

  const [loading, setLoading] = useState(true);
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [answers, setAnswers] = useState<AssessmentAnswer[]>([]);
  const [learningProgress, setLearningProgress] = useState<
    LearningProgress[]
  >([]);
  const [practiceSessions, setPracticeSessions] = useState<
    PracticeSession[]
  >([]);

  useEffect(() => {
    let mounted = true;

    async function loadProgress() {
      setLoading(true);

      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          router.push("/login");
          return;
        }

        const [
  assessmentsResponse,
  learningResponse,
  practiceResponse,
] = await Promise.all([
  supabase
    .from("assessments")
    .select(
      "id, score, correct_answers, total_questions, completed_at",
    )
    .eq("user_id", user.id)
    .order("completed_at", { ascending: false }),

  supabase
    .from("learning_progress")
    .select(
      "topic, lessons_completed, total_lessons, mastery_score",
    )
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false }),

  supabase
    .from("practice_sessions")
    .select(
      "id, difficulty, total_questions, correct_answers, score, completed_at",
    )
    .eq("user_id", user.id)
    .order("completed_at", { ascending: false }),
]);

if (assessmentsResponse.error) {
  throw assessmentsResponse.error;
}

if (learningResponse.error) {
  throw learningResponse.error;
}

if (practiceResponse.error) {
  throw practiceResponse.error;
}

const loadedAssessments = assessmentsResponse.data ?? [];

let loadedAnswers: AssessmentAnswer[] = [];

if (loadedAssessments.length > 0) {
  const assessmentIds = loadedAssessments.map(
    (assessment) => assessment.id,
  );

  const { data, error } = await supabase
    .from("assessment_answers")
    .select("assessment_id, category, is_correct")
    .in("assessment_id", assessmentIds);

  if (error) {
    throw error;
  }

  loadedAnswers = data ?? [];
}

if (!mounted) {
  return;
}

setAssessments(loadedAssessments);
setAnswers(loadedAnswers);
setLearningProgress(learningResponse.data ?? []);
setPracticeSessions(practiceResponse.data ?? []);
      } catch (error) {
        console.error("Progress load error:", error);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    void loadProgress();

    return () => {
      mounted = false;
    };
  }, [router, supabase]);

  const latestAssessment = assessments[0] ?? null;

  const baselineAssessment =
    assessments.length > 0
      ? assessments[assessments.length - 1]
      : null;

  const categoryPerformance = useMemo(() => {
    const categoryMap = new Map<
      string,
      {
        correct: number;
        total: number;
      }
    >();

    for (const answer of answers) {
      const current = categoryMap.get(answer.category) ?? {
        correct: 0,
        total: 0,
      };

      current.total += 1;

      if (answer.is_correct) {
        current.correct += 1;
      }

      categoryMap.set(answer.category, current);
    }

    return Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        correct: data.correct,
        total: data.total,
        accuracy:
          data.total > 0
            ? Math.round((data.correct / data.total) * 100)
            : 0,
      }))
      .sort((a, b) => a.accuracy - b.accuracy);
  }, [answers]);

  const weakTopics = categoryPerformance.filter(
    (item) => item.accuracy < 70,
  );

  const completedPracticeSessions = useMemo(
    () =>
      practiceSessions.filter(
        (session) => session.completed_at !== null,
      ),
    [practiceSessions],
  );

  const practiceAccuracy = useMemo(() => {
    if (completedPracticeSessions.length === 0) {
      return null;
    }

    const totalQuestions = completedPracticeSessions.reduce(
      (sum, session) => sum + session.total_questions,
      0,
    );

    const totalCorrect = completedPracticeSessions.reduce(
      (sum, session) => sum + session.correct_answers,
      0,
    );

    if (totalQuestions === 0) {
      return null;
    }

    return Math.round((totalCorrect / totalQuestions) * 100);
  }, [completedPracticeSessions]);

  const learningMastery = useMemo(() => {
    if (learningProgress.length === 0) {
      return null;
    }

    const validProgress = learningProgress.filter(
      (item) => item.total_lessons > 0,
    );

    if (validProgress.length === 0) {
      return null;
    }

    const totalMastery = validProgress.reduce(
      (sum, item) => sum + item.mastery_score,
      0,
    );

    return Math.round(totalMastery / validProgress.length);
  }, [learningProgress]);

  const learningCompletion = useMemo(() => {
    if (learningProgress.length === 0) {
      return 0;
    }

    const totalLessons = learningProgress.reduce(
      (sum, item) => sum + item.total_lessons,
      0,
    );

    const completedLessons = learningProgress.reduce(
      (sum, item) => sum + item.lessons_completed,
      0,
    );

    if (totalLessons === 0) {
      return 0;
    }

    return Math.round((completedLessons / totalLessons) * 100);
  }, [learningProgress]);

  const readiness = useMemo(
    () =>
      calculateReadiness({
        baselineAssessment,
        latestAssessment,
        practice:
          practiceAccuracy !== null
            ? { accuracy: practiceAccuracy }
            : null,
        learning:
          learningMastery !== null
            ? { mastery_score: learningMastery }
            : null,
      }),
    [
      baselineAssessment,
      latestAssessment,
      practiceAccuracy,
      learningMastery,
    ],
  );

  const assessmentCount = assessments.length;

  const totalPracticeQuestions = completedPracticeSessions.reduce(
    (sum, session) => sum + session.total_questions,
    0,
  );

  const totalPracticeCorrect = completedPracticeSessions.reduce(
    (sum, session) => sum + session.correct_answers,
    0,
  );

  const overallPracticeAccuracy =
    totalPracticeQuestions > 0
      ? Math.round(
          (totalPracticeCorrect / totalPracticeQuestions) * 100,
        )
      : null;

  const readinessLabel =
    readiness.currentReadiness >= 80
      ? "Strong"
      : readiness.currentReadiness >= 60
        ? "Developing"
        : readiness.currentReadiness > 0
          ? "Needs Work"
          : "Not Assessed";

  const getAccuracyLabel = (accuracy: number) => {
    if (accuracy >= 80) {
      return "Strong";
    }

    if (accuracy >= 60) {
      return "Developing";
    }

    return "Needs Work";
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <main className="min-h-screen bg-[#09090b] px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <div className="animate-pulse space-y-6">
            <div className="h-10 w-64 rounded-lg bg-white/10" />
            <div className="h-5 w-96 max-w-full rounded bg-white/5" />

            <div className="grid gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-32 rounded-2xl border border-white/10 bg-white/[0.03]"
                />
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div className="h-80 rounded-2xl border border-white/10 bg-white/[0.03]" />
              <div className="h-80 rounded-2xl border border-white/10 bg-white/[0.03]" />
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (assessments.length === 0) {
    return (
      <main className="min-h-screen bg-[#09090b] px-6 py-10 text-white">
        <div className="mx-auto max-w-7xl">
          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-12">
            <div className="max-w-2xl">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
                <Target className="h-6 w-6 text-white" />
              </div>

              <p className="mb-2 text-sm font-medium uppercase tracking-[0.18em] text-white/40">
                Progress
              </p>

              <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Your readiness journey starts here.
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-white/55 md:text-base">
                Complete your first assessment to establish a baseline.
                Future assessments, practice sessions, and learning
                performance will contribute to your readiness score.
              </p>

              <button
                type="button"
                onClick={() => router.push("/assessment")}
                className="mt-8 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-white/90"
              >
                Start Assessment
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#09090b] px-6 py-10 text-white">
      <div className="mx-auto max-w-7xl space-y-8">
        {/* Header */}
        <section>
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/40">
            Progress
          </p>

          <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
                Your placement readiness
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-white/50">
                Track how your assessment performance, practice accuracy,
                and learning mastery are changing over time.
              </p>
            </div>

            <button
              type="button"
              onClick={() => router.push("/assessment")}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-white/[0.08]"
            >
              Take Assessment
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Overview */}
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-white/50">
                Current Readiness
              </p>

              <BarChart3 className="h-4 w-4 text-white/40" />
            </div>

            <div className="mt-5 flex items-end gap-2">
              <span className="text-4xl font-semibold tracking-tight">
                {readiness.currentReadiness}%
              </span>

              <span className="mb-1 text-xs text-white/40">
                {readinessLabel}
              </span>
            </div>

            <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
              <div
                className="h-full rounded-full bg-white transition-all"
                style={{
                  width: `${readiness.currentReadiness}%`,
                }}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-white/50">Baseline</p>
              <Target className="h-4 w-4 text-white/40" />
            </div>

            <div className="mt-5">
              <span className="text-4xl font-semibold tracking-tight">
                {readiness.baselineScore !== null
                  ? `${readiness.baselineScore}%`
                  : "â€”"}
              </span>
            </div>

            <p className="mt-2 text-xs text-white/35">
              First recorded assessment
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-white/50">Improvement</p>
              <TrendingUp className="h-4 w-4 text-white/40" />
            </div>

            <div className="mt-5">
              <span className="text-4xl font-semibold tracking-tight">
                {readiness.improvement !== null
                  ? `${readiness.improvement > 0 ? "+" : ""}${readiness.improvement}%`
                  : "â€”"}
              </span>
            </div>

            <p className="mt-2 text-xs text-white/35">
              Current readiness vs baseline
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-white/50">Assessments</p>
              <Trophy className="h-4 w-4 text-white/40" />
            </div>

            <div className="mt-5">
              <span className="text-4xl font-semibold tracking-tight">
                {assessmentCount}
              </span>
            </div>

            <p className="mt-2 text-xs text-white/35">
              Completed assessments
            </p>
          </div>
        </section>

        {/* Readiness Engine */}
        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-white/50">
                  Readiness Engine
                </p>

                <h2 className="mt-1 text-xl font-semibold">
                  What is driving your score?
                </h2>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-sm font-medium">
                {readiness.currentReadiness}%
              </div>
            </div>

            <div className="mt-8 space-y-6">
              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-white/70">
                    Latest Assessment
                  </span>

                  <span className="text-white/50">
                    {readiness.components.assessment !== null
                      ? `${readiness.components.assessment}%`
                      : "Not available"}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-white transition-all"
                    style={{
                      width: `${
                        readiness.components.assessment ?? 0
                      }%`,
                    }}
                  />
                </div>

                <p className="mt-2 text-xs text-white/35">
                  50% of readiness calculation
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-white/70">
                    Practice Accuracy
                  </span>

                  <span className="text-white/50">
                    {readiness.components.practice !== null
                      ? `${readiness.components.practice}%`
                      : "Not available"}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-white transition-all"
                    style={{
                      width: `${
                        readiness.components.practice ?? 0
                      }%`,
                    }}
                  />
                </div>

                <p className="mt-2 text-xs text-white/35">
                  25% of readiness calculation
                </p>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="text-white/70">
                    Learning Mastery
                  </span>

                  <span className="text-white/50">
                    {readiness.components.learning !== null
                      ? `${readiness.components.learning}%`
                      : "Not available"}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-white transition-all"
                    style={{
                      width: `${
                        readiness.components.learning ?? 0
                      }%`,
                    }}
                  />
                </div>

                <p className="mt-2 text-xs text-white/35">
                  25% of readiness calculation
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <p className="text-sm font-medium text-white/50">
              Current Snapshot
            </p>

            <div className="mt-6 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                    <Target className="h-4 w-4 text-white/60" />
                  </div>

                  <div>
                    <p className="text-sm font-medium">
                      Assessment
                    </p>
                    <p className="text-xs text-white/35">
                      Latest checkpoint
                    </p>
                  </div>
                </div>

                <span className="text-sm font-medium">
                  {latestAssessment?.score ?? 0}%
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                    <CheckCircle2 className="h-4 w-4 text-white/60" />
                  </div>

                  <div>
                    <p className="text-sm font-medium">
                      Practice
                    </p>
                    <p className="text-xs text-white/35">
                      Completed sessions
                    </p>
                  </div>
                </div>

                <span className="text-sm font-medium">
                  {overallPracticeAccuracy !== null
                    ? `${overallPracticeAccuracy}%`
                    : "â€”"}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                    <BookOpen className="h-4 w-4 text-white/60" />
                  </div>

                  <div>
                    <p className="text-sm font-medium">
                      Learning
                    </p>
                    <p className="text-xs text-white/35">
                      Lesson completion
                    </p>
                  </div>
                </div>

                <span className="text-sm font-medium">
                  {learningProgress.length > 0
                    ? `${learningCompletion}%`
                    : "â€”"}
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Assessment Performance + Weak Topics */}
        <section className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white/50">
                  Assessment Performance
                </p>

                <h2 className="mt-1 text-xl font-semibold">
                  Category accuracy
                </h2>
              </div>

              <BarChart3 className="h-5 w-5 text-white/30" />
            </div>

            {categoryPerformance.length === 0 ? (
              <div className="mt-8 rounded-xl border border-dashed border-white/10 p-6 text-sm text-white/40">
                No category data available yet.
              </div>
            ) : (
              <div className="mt-8 space-y-5">
                {categoryPerformance.map((item) => (
                  <div key={item.category}>
                    <div className="mb-2 flex items-center justify-between gap-4">
                      <span className="text-sm text-white/70">
                        {item.category}
                      </span>

                      <span className="text-sm text-white/45">
                        {item.accuracy}%
                      </span>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className="h-full rounded-full bg-white transition-all"
                        style={{
                          width: `${item.accuracy}%`,
                        }}
                      />
                    </div>

                    <div className="mt-2 flex items-center justify-between text-xs text-white/30">
                      <span>
                        {item.correct}/{item.total} correct
                      </span>

                      <span>
                        {getAccuracyLabel(item.accuracy)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white/50">
                  Weak Topics
                </p>

                <h2 className="mt-1 text-xl font-semibold">
                  Areas to improve
                </h2>
              </div>

              <Target className="h-5 w-5 text-white/30" />
            </div>

            {weakTopics.length === 0 ? (
              <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.02] p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 text-white/60" />

                  <div>
                    <p className="text-sm font-medium">
                      No major weak areas
                    </p>

                    <p className="mt-1 text-xs leading-5 text-white/40">
                      Your current assessment categories are all at or
                      above 70% accuracy.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-3">
                {weakTopics.map((topic) => (
                  <div
                    key={topic.category}
                    className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <p className="text-sm font-medium">
                          {topic.category}
                        </p>

                        <p className="mt-1 text-xs text-white/35">
                          {topic.correct}/{topic.total} correct
                        </p>
                      </div>

                      <span className="text-sm font-semibold">
                        {topic.accuracy}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              onClick={() => router.push("/practice")}
              className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-white/70 transition hover:text-white"
            >
              Practice weak areas
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Learning + Practice */}
        <section className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white/50">
                  Learning Progress
                </p>

                <h2 className="mt-1 text-xl font-semibold">
                  Knowledge development
                </h2>
              </div>

              <BookOpen className="h-5 w-5 text-white/30" />
            </div>

            {learningProgress.length === 0 ? (
              <div className="mt-8">
                <p className="text-sm text-white/40">
                  No learning activity recorded yet.
                </p>

                <button
                  type="button"
                  onClick={() => router.push("/learn")}
                  className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium transition hover:bg-white/[0.08]"
                >
                  Start Learning
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {learningProgress.slice(0, 4).map((item) => {
                  const completion =
                    item.total_lessons > 0
                      ? Math.round(
                          (item.lessons_completed /
                            item.total_lessons) *
                            100,
                        )
                      : 0;

                  return (
                    <div
                      key={item.topic}
                      className="rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">
                            {item.topic}
                          </p>

                          <p className="mt-1 text-xs text-white/35">
                            {item.lessons_completed}/
                            {item.total_lessons} lessons
                          </p>
                        </div>

                        <span className="text-sm font-medium">
                          {item.mastery_score}%
                        </span>
                      </div>

                      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-white/10">
                        <div
                          className="h-full rounded-full bg-white"
                          style={{
                            width: `${completion}%`,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-white/50">
                  Practice Performance
                </p>

                <h2 className="mt-1 text-xl font-semibold">
                  Consistency outside assessments
                </h2>
              </div>

              <CheckCircle2 className="h-5 w-5 text-white/30" />
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <p className="text-xs text-white/35">
                  Sessions
                </p>

                <p className="mt-2 text-2xl font-semibold">
                  {completedPracticeSessions.length}
                </p>
              </div>

              <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <p className="text-xs text-white/35">
                  Accuracy
                </p>

                <p className="mt-2 text-2xl font-semibold">
                  {overallPracticeAccuracy !== null
                    ? `${overallPracticeAccuracy}%`
                    : "â€”"}
                </p>
              </div>
            </div>

            <div className="mt-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="flex items-center gap-3">
                <Clock3 className="h-4 w-4 text-white/40" />

                <div>
                  <p className="text-sm font-medium">
                    Questions attempted
                  </p>

                  <p className="mt-1 text-xs text-white/35">
                    {totalPracticeQuestions} questions across completed
                    sessions
                  </p>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/practice")}
              className="mt-6 inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-sm font-medium transition hover:bg-white/[0.08]"
            >
              Continue Practice
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </section>

        {/* Assessment History */}
        <section className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-white/50">
                Assessment History
              </p>

              <h2 className="mt-1 text-xl font-semibold">
                Your checkpoints
              </h2>
            </div>

            <Trophy className="h-5 w-5 text-white/30" />
          </div>

          <div className="mt-6 overflow-x-auto">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-[1.2fr_1fr_1fr_1fr] gap-4 border-b border-white/10 px-4 pb-3 text-xs font-medium uppercase tracking-wider text-white/30">
                <span>Assessment</span>
                <span>Score</span>
                <span>Accuracy</span>
                <span>Date</span>
              </div>

              <div className="divide-y divide-white/10">
                {assessments.map((assessment, index) => {
                  const isBaseline =
                    assessment.id === baselineAssessment?.id;

                  const accuracy =
                    assessment.total_questions > 0
                      ? Math.round(
                          (assessment.correct_answers /
                            assessment.total_questions) *
                            100,
                        )
                      : 0;

                  return (
                    <div
                      key={assessment.id}
                      className="grid grid-cols-[1.2fr_1fr_1fr_1fr] items-center gap-4 px-4 py-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]">
                          {isBaseline ? (
                            <Target className="h-4 w-4 text-white/50" />
                          ) : (
                            <Trophy className="h-4 w-4 text-white/50" />
                          )}
                        </div>

                        <div>
                          <p className="text-sm font-medium">
                            {isBaseline
                              ? "Entry Assessment"
                              : `Assessment ${assessments.length - index}`}
                          </p>

                          {isBaseline && (
                            <p className="mt-0.5 text-xs text-white/30">
                              Baseline
                            </p>
                          )}
                        </div>
                      </div>

                      <span className="text-sm font-medium">
                        {assessment.score}%
                      </span>

                      <span className="text-sm text-white/50">
                        {accuracy}%
                      </span>

                      <span className="text-sm text-white/40">
                        {formatDate(assessment.completed_at)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
```

---

## `app/signup/page.tsx`

```tsx
"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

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

    const { data, error: signupError } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        emailRedirectTo: new URL(
          "/auth/callback",
          window.location.origin
        ).toString(),
        data: {
          full_name: trimmedName,
        },
      },
    });

    setLoading(false);

    if (signupError) {
      setError(signupError.message);
      return;
    }

    if (data.session) {
      router.push("/onboarding");
      return;
    }

    setMessage(
      "Account created successfully. Please check your email to confirm your account."
    );
  };

  return (
    <main className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto grid min-h-screen max-w-7xl lg:grid-cols-2">
        {/* Left Side */}
        <section className="hidden flex-col justify-between border-r border-zinc-900 p-10 lg:flex">
          <div>
            <Link href="/" className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white font-black text-black">
                A
              </div>

              <span className="text-xl font-bold">
                Apti<span className="text-zinc-500">Dude</span>
              </span>
            </Link>
          </div>

          <div className="max-w-md">
            <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-zinc-500">
              Your preparation starts here
            </p>

            <h1 className="text-4xl font-bold leading-tight">
              Build your path to placement readiness.
            </h1>

            <p className="mt-5 leading-7 text-zinc-500">
              Learn concepts, train your skills, practice smarter, and
              understand exactly where you need to improve.
            </p>

            <div className="mt-8 space-y-4">
              {[
                "Personalized learning roadmap",
                "Topic-wise aptitude practice",
                "Performance and weakness analysis",
                "Company-focused preparation",
              ].map((item) => (
                <div key={item} className="flex items-center gap-3">
                  <CheckCircle2 size={18} className="text-zinc-300" />
                  <span className="text-sm text-zinc-400">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="text-xs text-zinc-700">
            Learn. Train. Practice. Improve. Crack Placements.
          </p>
        </section>

        {/* Right Side */}
        <section className="flex items-center justify-center px-6 py-12">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="mb-8 lg:hidden">
              <Link href="/" className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white font-black text-black">
                  A
                </div>

                <span className="text-xl font-bold">
                  Apti<span className="text-zinc-500">Dude</span>
                </span>
              </Link>
            </div>

            {/* Heading */}
            <div>
              <p className="text-sm text-zinc-500">
                Step 1 of your journey
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                Create your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-zinc-500">
                Start building your personalized placement preparation path.
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-red-900/50 bg-red-950/30 px-4 py-3 text-sm text-red-400"
              >
                {error}
              </div>
            )}

            {/* Success */}
            {message && (
              <div
                role="status"
                className="mt-6 rounded-xl border border-emerald-900/50 bg-emerald-950/30 px-4 py-3 text-sm leading-6 text-emerald-400"
              >
                {message}
              </div>
            )}

            {/* Signup Form */}
            <form onSubmit={handleSignup} className="mt-8 space-y-5">
              {/* Name */}
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-zinc-300"
                >
                  Full name
                </label>

                <input
                  id="name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Enter your name"
                  disabled={loading}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none transition placeholder:text-zinc-700 focus:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-zinc-300"
                >
                  Email
                </label>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  disabled={loading}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none transition placeholder:text-zinc-700 focus:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-zinc-300"
                >
                  Password
                </label>

                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Create a password"
                  disabled={loading}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm outline-none transition placeholder:text-zinc-700 focus:border-zinc-500 disabled:cursor-not-allowed disabled:opacity-50"
                />

                <p className="mt-2 text-xs text-zinc-700">
                  Use at least 6 characters.
                </p>
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight
                      size={17}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>
            </form>

            {/* Login */}
            <p className="mt-6 text-center text-sm text-zinc-600">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-zinc-300 transition hover:text-white"
              >
                Sign in
              </Link>
            </p>

            {/* Terms */}
            <p className="mt-8 text-center text-xs leading-5 text-zinc-700">
              By creating an account, you agree to use AptiDude for
              educational and placement preparation purposes.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
```

---

## `app/train/page.tsx`

```tsx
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
      "A shirt costs â‚¹800. It is sold at a 15% discount. What is the selling price?",
    options: ["â‚¹680", "â‚¹700", "â‚¹720", "â‚¹740"],
    answer: 0,
    explanation:
      "15% of â‚¹800 = â‚¹120. Therefore, selling price = â‚¹800 âˆ’ â‚¹120 = â‚¹680.",
  },
  {
    id: 2,
    question:
      "A number is increased from 200 to 250. What is the percentage increase?",
    options: ["20%", "25%", "30%", "35%"],
    answer: 1,
    explanation:
      "Increase = 250 âˆ’ 200 = 50. Percentage increase = (50 Ã· 200) Ã— 100 = 25%.",
  },
  {
    id: 3,
    question: "What is 35% of 400?",
    options: ["120", "130", "140", "150"],
    answer: 2,
    explanation:
      "35% of 400 = (35 Ã· 100) Ã— 400 = 140.",
  },
  {
    id: 4,
    question:
      "A value decreases from 500 to 400. What is the percentage decrease?",
    options: ["10%", "15%", "20%", "25%"],
    answer: 2,
    explanation:
      "Decrease = 500 âˆ’ 400 = 100. Percentage decrease = (100 Ã· 500) Ã— 100 = 20%.",
  },
  {
    id: 5,
    question: "If 40% of a number is 80, what is the number?",
    options: ["160", "180", "200", "220"],
    answer: 2,
    explanation:
      "40% Ã— Number = 80. Therefore, Number = 80 Ã· 0.40 = 200.",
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
            <span>Percentage Â· Training Challenge</span>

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
```

---

## `CLAUDE.md`

```markdown
@AGENTS.md
```

---

## `eslint.config.mjs`

```js
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
```

---

## `lib/readiness.ts`

```ts
export type AssessmentScore = {
  score: number;
};

export type PracticePerformance = {
  accuracy: number;
};

export type LearningPerformance = {
  mastery_score: number;
};

type ReadinessInput = {
  baselineAssessment?: AssessmentScore | null;
  latestAssessment?: AssessmentScore | null;
  practice?: PracticePerformance | null;
  learning?: LearningPerformance | null;
};

type ReadinessResult = {
  currentReadiness: number;
  baselineScore: number | null;
  improvement: number | null;
  components: {
    assessment: number | null;
    practice: number | null;
    learning: number | null;
  };
};

export function calculateReadiness({
  baselineAssessment,
  latestAssessment,
  practice,
  learning,
}: ReadinessInput): ReadinessResult {
  const baselineScore = baselineAssessment?.score ?? null;

  const assessmentScore = latestAssessment?.score ?? null;
  const practiceScore = practice?.accuracy ?? null;
  const learningScore = learning?.mastery_score ?? null;

  const availableComponents: {
    score: number;
    weight: number;
  }[] = [];

  if (assessmentScore !== null) {
    availableComponents.push({
      score: assessmentScore,
      weight: 50,
    });
  }

  if (practiceScore !== null) {
    availableComponents.push({
      score: practiceScore,
      weight: 25,
    });
  }

  if (learningScore !== null) {
    availableComponents.push({
      score: learningScore,
      weight: 25,
    });
  }

  let currentReadiness = 0;

  if (availableComponents.length > 0) {
    const totalWeight = availableComponents.reduce(
      (sum, component) => sum + component.weight,
      0,
    );

    const weightedScore = availableComponents.reduce(
      (sum, component) =>
        sum + component.score * component.weight,
      0,
    );

    currentReadiness = Math.round(weightedScore / totalWeight);
  }

  const improvement =
    baselineScore !== null
      ? currentReadiness - baselineScore
      : null;

  return {
    currentReadiness,
    baselineScore,
    improvement,
    components: {
      assessment: assessmentScore,
      practice: practiceScore,
      learning: learningScore,
    },
  };
}
```

---

## `lib/supabase/client.ts`

```ts
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  );
}
```

---

## `next.config.ts`

```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
        ],
      },
    ];
  },
};

export default nextConfig;
```

---

## `package.json`

```json
{
  "name": "aptidude",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint"
  },
  "dependencies": {
    "@supabase/ssr": "^0.12.5",
    "@supabase/supabase-js": "^2.112.4",
    "framer-motion": "^13.1.1",
    "lucide-react": "^1.38.0",
    "next": "16.3.3",
    "react": "19.2.8",
    "react-dom": "19.2.8"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "eslint": "^9",
    "eslint-config-next": "16.3.3",
    "tailwindcss": "^4",
    "typescript": "^5"
  }
}
```

---

## `postcss.config.mjs`

```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

---

## `proxy.ts`

```ts
import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },

        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => {
            request.cookies.set(name, value);
          });

          response = NextResponse.next({
            request,
          });

          cookiesToSet.forEach(({ name, value, options }) => {
            response.cookies.set(name, value, options);
          });
        },
      },
    }
  );

  // `getClaims` verifies the JWT rather than trusting a cookie-backed
  // session object. The proxy is only an early navigation guard; database
  // policies must still enforce ownership at the data layer.
  const { data: claims } = await supabase.auth.getClaims();

  const protectedRoutes = [
    "/dashboard",
    "/assessment",
    "/progress",
    "/practice",
    "/learn",
    "/mentor",
    "/train",
    "/companies",
    "/onboarding",
  ];

  const isProtectedRoute = protectedRoutes.some(
    (route) =>
      request.nextUrl.pathname === route ||
      request.nextUrl.pathname.startsWith(`${route}/`)
  );

  if (isProtectedRoute && !claims?.claims.sub) {
    const loginUrl = request.nextUrl.clone();

    loginUrl.pathname = "/login";
    loginUrl.searchParams.set(
      "redirect",
      request.nextUrl.pathname
    );

    return NextResponse.redirect(loginUrl);
  }

  return response;
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/assessment/:path*",
    "/progress/:path*",
    "/practice/:path*",
    "/learn/:path*",
    "/mentor/:path*",
    "/train/:path*",
    "/companies/:path*",
    "/onboarding/:path*",
  ],
};
```

---

## `README.md`

```markdown
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
```

---

## `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [
      {
        "name": "next"
      }
    ],
    "paths": {
      "@/*": ["./*"]
    }
  },
  "include": [
    "next-env.d.ts",
    "**/*.ts",
    "**/*.tsx",
    ".next/types/**/*.ts",
    ".next/dev/types/**/*.ts",
    "**/*.mts"
  ],
  "exclude": ["node_modules"]
}
```

---

## `utils/supabase/server.ts`

```ts
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },

        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) => {
              cookieStore.set(name, value, options);
            });
          } catch {
            // Cookie writes may not be available in some Server Component contexts.
          }
        },
      },
    }
  );
}
```
