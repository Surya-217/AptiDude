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