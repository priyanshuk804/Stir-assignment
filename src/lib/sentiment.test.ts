import { describe, expect, it } from "vitest";
import { buildFallbackInsights, classifyFromScore } from "./sentiment";

describe("classifyFromScore", () => {
  it("classifies positive scores", () => {
    expect(classifyFromScore(0.9)).toBe("Positive");
    expect(classifyFromScore(0.6)).toBe("Positive");
  });

  it("classifies negative scores", () => {
    expect(classifyFromScore(0.1)).toBe("Negative");
    expect(classifyFromScore(0.4)).toBe("Negative");
  });

  it("classifies mixed scores", () => {
    expect(classifyFromScore(0.5)).toBe("Mixed");
  });
});

describe("buildFallbackInsights", () => {
  it("returns positive sentiment when reviews contain positive words", () => {
    const insights = buildFallbackInsights([
      "I absolutely love this movie, it is fantastic and amazing.",
    ]);
    expect(insights.overall).toBe("Positive");
    expect(insights.summary).toContain("positive");
  });

  it("returns negative sentiment when reviews contain negative words", () => {
    const insights = buildFallbackInsights([
      "This was a terrible and boring experience, really disappointing.",
    ]);
    expect(insights.overall).toBe("Negative");
    expect(insights.summary).toContain("negative");
  });

  it("handles empty reviews gracefully", () => {
    const insights = buildFallbackInsights([]);
    expect(["Positive", "Mixed", "Negative"]).toContain(insights.overall);
    expect(insights.summary.length).toBeGreaterThan(0);
  });
});

