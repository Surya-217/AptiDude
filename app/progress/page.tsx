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
import { ProgressIndicator } from "@/components/ui/ProgressIndicator";
import { StatusMessage } from "@/components/ui/StatusMessage";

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
  const [loadError, setLoadError] = useState("");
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
      setLoadError("");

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

        if (mounted) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Unable to load your progress right now.",
          );
        }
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
      <main
        className="min-h-screen bg-[var(--background)] px-6 py-10 text-[var(--text-primary)]"
        aria-labelledby="progress-title"
      >
        <div className="mx-auto max-w-7xl">
          <div className="space-y-6" role="status" aria-live="polite" aria-busy="true">
            <p className="sr-only">Loading progress data...</p>
            <div className="h-10 w-64 animate-pulse rounded-lg bg-white/10" />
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
      <main
        className="min-h-screen bg-[var(--background)] px-6 py-10 text-[var(--text-primary)]"
        aria-labelledby="readiness-page-heading"
      >
        <div className="mx-auto max-w-7xl">
          {loadError && (
            <div className="mb-6">
              <StatusMessage type="error" message={loadError} />
            </div>
          )}

          <section className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 md:p-12">
            <div className="max-w-2xl">
              <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05]">
                <Target aria-hidden="true" className="h-6 w-6 text-white" />
              </div>

              <p className="mb-2 text-sm font-medium uppercase tracking-[0.18em] text-white/40">
                Progress
              </p>

              <h1
                id="readiness-page-heading"
                className="text-3xl font-semibold tracking-tight md:text-4xl"
              >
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
    <main
      className="min-h-screen bg-[var(--background)] px-6 py-10 text-[var(--text-primary)]"
      aria-labelledby="progress-title"
    >
      <div className="mx-auto max-w-7xl space-y-8">
        {loadError && (
          <StatusMessage type="error" message={loadError} />
        )}

        {/* Header */}
        <section aria-labelledby="progress-title">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-white/40">
            Progress
          </p>

          <div className="mt-2 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h1
                id="progress-title"
                className="text-3xl font-semibold tracking-tight md:text-4xl"
              >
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

              <BarChart3 aria-hidden="true" className="h-4 w-4 text-white/40" />
            </div>

            <div className="mt-5 flex items-end gap-2">
              <span className="text-4xl font-semibold tracking-tight">
                {readiness.currentReadiness}%
              </span>

              <span className="mb-1 text-xs text-white/40">
                {readinessLabel}
              </span>
            </div>

            <div className="mt-4">
              <ProgressIndicator
                value={readiness.currentReadiness}
                label="Current readiness"
                showValue={false}
              />
            </div>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-white/50">Baseline</p>
              <Target aria-hidden="true" className="h-4 w-4 text-white/40" />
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
              <TrendingUp aria-hidden="true" className="h-4 w-4 text-white/40" />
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
              <Trophy aria-hidden="true" className="h-4 w-4 text-white/40" />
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

                <ProgressIndicator
                  value={readiness.components.assessment ?? 0}
                  label="Latest Assessment"
                  showValue={false}
                />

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

                <ProgressIndicator
                  value={readiness.components.practice ?? 0}
                  label="Practice Accuracy"
                  showValue={false}
                />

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

                <ProgressIndicator
                  value={readiness.components.learning ?? 0}
                  label="Learning Mastery"
                  showValue={false}
                />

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
                    <Target aria-hidden="true" className="h-4 w-4 text-white/60" />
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
                    <CheckCircle2 aria-hidden="true" className="h-4 w-4 text-white/60" />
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
                    <BookOpen aria-hidden="true" className="h-4 w-4 text-white/60" />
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

              <BarChart3 aria-hidden="true" className="h-5 w-5 text-white/30" />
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

              <Target aria-hidden="true" className="h-5 w-5 text-white/30" />
            </div>

            {weakTopics.length === 0 ? (
              <div className="mt-8 rounded-xl border border-white/10 bg-white/[0.02] p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 aria-hidden="true" className="mt-0.5 h-5 w-5 text-white/60" />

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

              <BookOpen aria-hidden="true" className="h-5 w-5 text-white/30" />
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

                      <div className="mt-4">
                        <ProgressIndicator
                          value={completion}
                          label={`${item.topic} lesson completion`}
                          showValue={false}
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

              <CheckCircle2 aria-hidden="true" className="h-5 w-5 text-white/30" />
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
                <Clock3 aria-hidden="true" className="h-4 w-4 text-white/40" />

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
        <section
          aria-labelledby="assessment-history-heading"
          className="rounded-2xl border border-white/10 bg-white/[0.03] p-6"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-white/50">
                Assessment History
              </p>

              <h2
                id="assessment-history-heading"
                className="mt-1 text-xl font-semibold"
              >
                Your checkpoints
              </h2>
            </div>

            <Trophy aria-hidden="true" className="h-5 w-5 text-white/30" />
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <caption className="sr-only">
                Assessment history showing score, accuracy, and completion date.
              </caption>

              <thead>
                <tr className="border-b border-white/10 text-xs font-medium uppercase tracking-wider text-white/30">
                  <th scope="col" className="px-4 pb-3 font-medium">
                    Assessment
                  </th>
                  <th scope="col" className="px-4 pb-3 font-medium">
                    Score
                  </th>
                  <th scope="col" className="px-4 pb-3 font-medium">
                    Accuracy
                  </th>
                  <th scope="col" className="px-4 pb-3 font-medium">
                    Date
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-white/10">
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
                    <tr key={assessment.id}>
                      <th scope="row" className="px-4 py-4 text-left font-normal">
                        <div className="flex items-center gap-3">
                          <div
                            aria-hidden="true"
                            className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04]"
                          >
                            {isBaseline ? (
                              <Target aria-hidden="true" className="h-4 w-4 text-white/50" />
                            ) : (
                              <Trophy aria-hidden="true" className="h-4 w-4 text-white/50" />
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
                      </th>

                      <td className="px-4 py-4 text-sm font-medium">
                        {assessment.score}%
                      </td>

                      <td className="px-4 py-4 text-sm text-white/50">
                        {accuracy}%
                      </td>

                      <td className="px-4 py-4 text-sm text-white/40">
                        {formatDate(assessment.completed_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}