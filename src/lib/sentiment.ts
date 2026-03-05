export type OverallSentiment = "Positive" | "Mixed" | "Negative";

export interface SentimentInsights {
  overall: OverallSentiment;
  summary: string;
  themes: string[];
}

export function classifyFromScore(score: number): OverallSentiment {
  if (score >= 0.6) return "Positive";
  if (score <= 0.4) return "Negative";
  return "Mixed";
}

export function buildFallbackInsights(reviews: string[]): SentimentInsights {
  const joined = reviews.join(" ").toLowerCase();

  const positiveWords = ["great", "amazing", "excellent", "love", "fantastic"];
  const negativeWords = ["bad", "boring", "terrible", "awful", "disappointing"];

  let score = 0.5;

  for (const word of positiveWords) {
    if (joined.includes(word)) score += 0.05;
  }

  for (const word of negativeWords) {
    if (joined.includes(word)) score -= 0.05;
  }

  if (score < 0) score = 0;
  if (score > 1) score = 1;

  const overall = classifyFromScore(score);

  return {
    overall,
    summary:
      overall === "Positive"
        ? "Viewers are generally positive about this movie."
        : overall === "Negative"
          ? "Viewers are largely negative about this movie."
          : "Audience reactions are mixed, with both likes and dislikes.",
    themes: [],
  };
}

