"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock3, Flag } from "lucide-react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

import ChoiceGroup from "@/components/ui/ChoiceGroup";
import ProgressIndicator from "@/components/ui/ProgressIndicator";
import AccessibleDialog from "@/components/ui/AccessibleDialog";
import StatusMessage from "@/components/ui/StatusMessage";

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
      "A product costs ₹500 and is sold for ₹600. What is the profit percentage?",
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
const TIME_ANNOUNCEMENT_THRESHOLDS = [60, 30, 10, 5];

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
  const [submitError, setSubmitError] = useState("");
  const answersRef = useRef(answers);
  const hasSubmittedRef = useRef(false);
  const questionHeadingRef = useRef<HTMLHeadingElement>(null);
  const submitAssessment = useCallback(async () => {
    if (hasSubmittedRef.current) {
      return;
    }

    hasSubmittedRef.current = true;
    setIsSaving(true);

    const currentAnswers = answersRef.current;

    try {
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

      const correct = currentAnswers.reduce((total, selected, index) => {
        return selected === questions[index].answer ? total + 1 : total;
      }, 0);

      const score = Math.round((correct / questions.length) * 100);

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

      const {
        data: assessment,
        error: assessmentError,
      } = await supabase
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

      const answerRows = questions.map((question, index) => ({
        assessment_id: assessment.id,
        question_id: question.id,
        category: question.category,
        selected_answer: currentAnswers[index],
        correct_answer: question.answer,
        is_correct: currentAnswers[index] === question.answer,
      }));

      const { error: answersError } = await supabase
        .from("assessment_answers")
        .insert(answerRows);

      if (answersError) {
        throw new Error(
          `Failed to save assessment answers: ${answersError.message}`
        );
      }

      const result: AssessmentResult = {
        score,
        correct,
        total: questions.length,
        categoryResults,
      };

      localStorage.setItem("aptidude-assessment", JSON.stringify(result));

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

      setSubmitError(message);
      setShowSubmitModal(true);
    }
  }, [router, supabase]);

  useEffect(() => {
    if (hasSubmittedRef.current) {
      return;
    }

    const timer = window.setInterval(() => {
      setTimeLeft((previousTime) => {
        if (hasSubmittedRef.current) {
          window.clearInterval(timer);
          return previousTime;
        }

        if (previousTime <= 1) {
          window.clearInterval(timer);

          void submitAssessment();
          return 0;
        }

        return previousTime - 1;
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [submitAssessment]);

  const timeAnnouncement =
    timeLeft === 0
      ? "Time is up. Your assessment is being submitted automatically."
      : TIME_ANNOUNCEMENT_THRESHOLDS.includes(timeLeft)
        ? timeLeft === 60
          ? "1 minute remaining."
          : `${timeLeft} seconds remaining.`
        : "";

  useEffect(() => {
    questionHeadingRef.current?.focus();
  }, [currentQuestion]);

  const selectAnswer = (answerIndex: number) => {
    if (hasSubmittedRef.current || isSaving || timeLeft === 0) {
      return;
    }

    const updatedAnswers = [...answersRef.current];
    updatedAnswers[currentQuestion] = answerIndex;

    answersRef.current = updatedAnswers;
    setAnswers(updatedAnswers);
  };

  const nextQuestion = () => {
    if (
      currentQuestion < questions.length - 1 &&
      !hasSubmittedRef.current &&
      !isSaving &&
      timeLeft > 0
    ) {
      setCurrentQuestion((current) => current + 1);
    }
  };

  const previousQuestion = () => {
    if (
      currentQuestion > 0 &&
      !hasSubmittedRef.current &&
      !isSaving &&
      timeLeft > 0
    ) {
      setCurrentQuestion((current) => current - 1);
    }
  };

  const goToQuestion = (index: number) => {
    if (
      hasSubmittedRef.current ||
      isSaving ||
      timeLeft === 0 ||
      index < 0 ||
      index >= questions.length
    ) {
      return;
    }

    setCurrentQuestion(index);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
  };

  const question = questions[currentQuestion];
  const answeredCount = answers.filter((answer) => answer !== -1).length;
  const isTimeExpired = timeLeft === 0;

  const dialogTitle = submitError
    ? "Assessment submission failed"
    : isTimeExpired
      ? "Time expired"
      : "Are you ready to submit?";

  const dialogDescription = submitError
    ? "Your answers were not saved. Review the error below and try submitting again."
    : isTimeExpired
      ? "The assessment time has ended. Try submitting again to save your answers."
      : `You have answered ${answeredCount} of ${questions.length} questions. Unanswered questions will be counted as incorrect.`;

  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--text-primary)]">
      <div className="mx-auto flex min-h-screen max-w-6xl flex-col px-6 py-6">
        <header className="flex items-center justify-between border-b border-[var(--border)] pb-6">
          <div className="flex items-center gap-3">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--text-primary)] font-black text-[var(--background)]"
            >
              A
            </div>

            <div>
              <p className="font-bold text-[var(--text-primary)]">
                Apti
                <span className="text-[var(--text-secondary)]">Dude</span>
              </p>

              <p className="text-xs text-[var(--text-muted)]">
                Initial Assessment
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1">
            <div
              role="timer"
              aria-label={`Time remaining: ${formatTime(timeLeft)}`}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold ${
                timeLeft <= 60
                  ? "border-[var(--burgundy)] text-[var(--text-primary)]"
                  : "border-[var(--border)] text-[var(--text-secondary)]"
              }`}
            >
              <Clock3 size={16} aria-hidden="true" />
              <span>{formatTime(timeLeft)}</span>
            </div>

            <p
              className="sr-only"
              role={isTimeExpired ? "alert" : "status"}
              aria-live={isTimeExpired ? "assertive" : "polite"}
              aria-atomic="true"
            >
              {timeAnnouncement}
            </p>
          </div>
        </header>

        <div className="mt-6">
          <ProgressIndicator
            value={currentQuestion + 1}
            max={questions.length}
            label={`Question ${currentQuestion + 1} of ${questions.length}`}
          />

          <p
            className="mt-2 text-right text-xs text-[var(--text-muted)]"
            aria-live="polite"
          >
            {answeredCount} of {questions.length} answered
          </p>
        </div>

        <section
          aria-labelledby="assessment-question"
          className="flex flex-1 items-center justify-center py-12"
        >
          <div className="grid w-full gap-8 lg:grid-cols-[1fr_260px]">
            <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-7 sm:p-10">
              <div className="mb-8">
                <span className="rounded-lg bg-[var(--surface-elevated)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)]">
                  {question.category}
                </span>

                <h1
                  id="assessment-question"
                  ref={questionHeadingRef}
                  tabIndex={-1}
                  className="mt-6 text-2xl font-bold leading-relaxed outline-none sm:text-3xl"
                >
                  <span className="sr-only">
                    Question {currentQuestion + 1} of {questions.length}: {" "}
                  </span>
                  {question.question}
                </h1>
              </div>

              <div className="mt-8">
                <ChoiceGroup
                  label="Answer choices"
                  name={`assessment-question-${question.id}`}
                  value={
                    answers[currentQuestion] >= 0
                      ? String(answers[currentQuestion])
                      : ""
                  }
                  onChange={(value) => selectAnswer(Number(value))}
                  disabled={isSubmitted || isSaving || isTimeExpired}
                  required
                  options={question.options.map((option, index) => ({
                    value: String(index),
                    label: option,
                  }))}
                />
              </div>

              <div className="mt-8 flex items-center justify-between border-t border-[var(--border)] pt-6">
                <button
                  type="button"
                  onClick={previousQuestion}
                  disabled={
                    currentQuestion === 0 || isSubmitted || isSaving || isTimeExpired
                  }
                  aria-label={
                    currentQuestion > 0
                      ? `Previous question, question ${currentQuestion} of ${questions.length}`
                      : "Previous question"
                  }
                  className="rounded-xl px-4 py-3 text-sm font-medium text-[var(--text-secondary)] transition hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {currentQuestion < questions.length - 1 ? (
                  <button
                    type="button"
                    onClick={nextQuestion}
                    disabled={isSubmitted || isSaving || isTimeExpired}
                    aria-label={`Next question, question ${currentQuestion + 2} of ${questions.length}`}
                    className="rounded-xl bg-[var(--burgundy)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--burgundy-deep)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitError("");
                      setShowSubmitModal(true);
                    }}
                    disabled={isSubmitted || isSaving}
                    aria-label="Open assessment submission confirmation"
                    className="rounded-xl bg-[var(--burgundy)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--burgundy-deep)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Submit Assessment
                  </button>
                )}
              </div>
            </div>

            <aside
              aria-label="Assessment question navigator"
              className="h-fit rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest text-[var(--text-muted)]">
                    Questions
                  </p>

                  <h2 className="mt-2 font-bold text-[var(--text-primary)]">
                    Assessment Map
                  </h2>
                </div>

                <Flag
                  size={17}
                  aria-hidden="true"
                  className="text-[var(--text-muted)]"
                />
              </div>

              <div className="mt-6 grid grid-cols-5 gap-2">
                {questions.map((item, index) => {
                  const answered = answers[index] !== -1;
                  const active = currentQuestion === index;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => goToQuestion(index)}
                      disabled={
                        isSubmitted || isSaving || isTimeExpired
                      }
                      aria-current={active ? "step" : undefined}
                      aria-label={`Go to question ${index + 1}${
                        active
                          ? ", current question"
                          : answered
                            ? ", answered"
                            : ", not answered"
                      }`}
                      className={`flex h-10 items-center justify-center rounded-lg border text-xs font-semibold transition ${
                        active
                          ? "border-[var(--brass)] bg-[var(--brass)] text-[var(--background)]"
                          : answered
                            ? "border-[var(--emerald)] bg-[var(--success-muted)] text-[var(--text-primary)]"
                            : "border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                      } disabled:cursor-not-allowed disabled:opacity-60`}
                    >
                      {index + 1}
                    </button>
                  );
                })}
              </div>

              <div className="mt-6 space-y-3 border-t border-[var(--border)] pt-5">
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-[var(--brass)]"
                  />
                  Current
                </div>

                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full bg-[var(--emerald)]"
                  />
                  Answered
                </div>

                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span
                    aria-hidden="true"
                    className="h-2.5 w-2.5 rounded-full border border-[var(--border-strong)]"
                  />
                  Not answered
                </div>
              </div>

              <div className="mt-6 rounded-2xl bg-[var(--surface-elevated)] p-4">
                <p className="text-xs text-[var(--text-muted)]">Completion</p>

                <p className="mt-2 font-mono text-xl font-bold text-[var(--text-primary)]">
                  {answeredCount}/{questions.length}
                </p>
              </div>
            </aside>
          </div>
        </section>
      </div>

      <AccessibleDialog
        open={showSubmitModal}
        onClose={() => {
          if (!isSaving && !isTimeExpired) {
            setSubmitError("");
            setShowSubmitModal(false);
          }
        }}
        title={dialogTitle}
        description={dialogDescription}
      >
        <div aria-busy={isSaving}>
          <StatusMessage message={submitError} type="error" />

          <p
            className="sr-only"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {isSaving ? "Saving your assessment. Please wait." : ""}
          </p>

          {!submitError && !isTimeExpired && (
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                <p className="text-xs text-[var(--text-muted)]">Answered</p>
                <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">
                  {answeredCount}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4">
                <p className="text-xs text-[var(--text-muted)]">Remaining</p>
                <p className="mt-2 text-xl font-bold text-[var(--text-primary)]">
                  {questions.length - answeredCount}
                </p>
              </div>
            </div>
          )}

          {isTimeExpired && !submitError && (
            <div className="rounded-2xl border border-[var(--burgundy)] bg-[var(--surface-elevated)] p-4">
              <p className="text-sm text-[var(--text-secondary)]">
                Your answers are still available. Submit now to save the
                assessment result.
              </p>
            </div>
          )}

          <div className="mt-7 flex gap-3">
            <button
              type="button"
              onClick={() => {
                setSubmitError("");
                setShowSubmitModal(false);
              }}
              disabled={isSaving || isTimeExpired}
              className="flex-1 rounded-xl border border-[var(--border)] px-4 py-3 text-sm font-semibold text-[var(--text-secondary)] transition hover:bg-[var(--surface-elevated)] hover:text-[var(--text-primary)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Continue Assessment
            </button>

            <button
              type="button"
              onClick={() => void submitAssessment()}
              disabled={isSaving}
              className="flex-1 rounded-xl bg-[var(--burgundy)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--burgundy-deep)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSaving ? "Saving…" : "Submit"}
            </button>
          </div>
        </div>
      </AccessibleDialog>
    </main>
  );
}
