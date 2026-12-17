import {
  extractStringFromSources,
  extractStringListFromSources,
  firstDefined,
} from "./shared";

export function normalizeScreeningResult(raw) {
  if (!raw || typeof raw !== "object") return null;

  const sources = [
    raw,
    raw.analysis,
    raw.details,
    raw.result,
    raw.aiAnalysis,
    raw.ai_analysis,
    raw.data,
  ].filter(
    (section) =>
      section && typeof section === "object" && !Array.isArray(section),
  );

  const score = firstDefined(
    raw.score,
    raw.matchScore,
    raw.match_score,
    raw.aiScore,
    raw.ai_score,
    raw.percentage,
    raw.matchPercentage,
    raw.match_percentage,
    "",
  );

  const insight = extractStringFromSources(sources, [
    "summary",
    "insight",
    "justification",
    "justifikasi",
    "reasoning",
    "conclusion",
    "analysis",
    "review",
    "description",
    "notes",
    "note",
    "recommendation",
  ]);

  const recommendation = extractStringFromSources(sources, [
    "recommendation",
    "decision",
    "verdict",
    "recommendationDecision",
    "recommendation_decision",
    "finalRecommendation",
    "final_recommendation",
    "hrRecommendation",
    "hr_recommendation",
    "advice",
    "suggestion",
    "conclusion",
  ]);

  const strengths = extractStringListFromSources(sources, [
    "strengths",
    "strength",
    "strongPoints",
    "strong_points",
    "pros",
    "advantages",
    "positivePoints",
    "positive_points",
    "highlights",
    "matches",
    "kelebihan",
    "poinKuat",
    "poin_kuat",
  ]);

  const weaknesses = extractStringListFromSources(sources, [
    "weaknesses",
    "weakness",
    "gaps",
    "gap",
    "cons",
    "concerns",
    "concern",
    "missingPoints",
    "missing_points",
    "improvements",
    "areasForImprovement",
    "areas_for_improvement",
    "kekurangan",
    "catatanGap",
    "catatan_gap",
  ]);

  const interviewQuestions = extractStringListFromSources(sources, [
    "interviewQuestions",
    "interview_questions",
    "suggestedQuestions",
    "suggested_questions",
    "questions",
    "questionSuggestions",
    "question_suggestions",
    "interview",
    "interviewPlan",
    "interview_plan",
    "pertanyaanWawancara",
    "pertanyaan_wawancara",
  ]);

  const status = firstDefined(raw.status, raw.state, "SCREENED");

  return {
    ...raw,
    score,
    insight,
    recommendation,
    strengths,
    weaknesses,
    interviewQuestions,
    status: status || "SCREENED",
  };
}

function looksLikeScreeningResult(obj) {
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;
  const keys = [
    "score",
    "matchScore",
    "match_score",
    "aiScore",
    "ai_score",
    "percentage",
    "summary",
    "insight",
    "justification",
    "strengths",
    "weaknesses",
    "gaps",
    "recommendation",
    "interviewQuestions",
    "suggestedQuestions",
    "analysis",
  ];
  return keys.some(
    (key) => obj[key] !== undefined && obj[key] !== null && obj[key] !== "",
  );
}

export function extractRescreenScreeningResult(result) {
  if (!result || typeof result !== "object") return null;

  const application =
    (result.application &&
      typeof result.application === "object" &&
      result.application) ||
    (result.data?.application &&
      typeof result.data.application === "object" &&
      result.data.application) ||
    null;
  const envelope =
    result.data &&
    typeof result.data === "object" &&
    !Array.isArray(result.data)
      ? result.data
      : null;

  const candidates = [
    result.screeningResult,
    result.screening_result,
    envelope?.screeningResult,
    envelope?.screening_result,
    application?.screeningResult,
    application?.screening_result,
    result,
    envelope,
  ];

  for (const candidate of candidates) {
    if (looksLikeScreeningResult(candidate))
      return normalizeScreeningResult(candidate);
  }
  return null;
}
