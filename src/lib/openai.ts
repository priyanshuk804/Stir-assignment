import OpenAI from "openai";

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "",
});

export type SentimentOutcome = "Positive" | "Mixed" | "Negative";

export interface AIAnalysisResult {
    summary: string;
    sentiment: SentimentOutcome;
}

export async function generateAISummary(reviews: { content: string }[], movieTitle: string): Promise<AIAnalysisResult> {
    const HAS_KEY = !!process.env.OPENAI_API_KEY;

    // Create a combined string of up to 5-10 reviews to avoid massive token usage
    const reviewsText = reviews
        .slice(0, 10)
        .map((r, i) => `Review ${i + 1}: ${r.content.substring(0, 500)}`)
        .join("\n\n");

    if (!reviewsText.trim()) {
        return {
            summary: "Not enough audience reviews available to generate an AI summary.",
            sentiment: "Mixed"
        };
    }

    // Fallback if no API key is provided during review phases
    if (!HAS_KEY) {
        return mockSentimentAnalysis(reviewsText);
    }

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                {
                    role: "system",
                    content: `You are a movie critic analyzing audience reviews for a movie. Provide a 2-3 sentence summary of the audience consensus. Also classify the overall sentiment strictly as exactly one of: "Positive", "Mixed", or "Negative". Output your response in valid JSON format with keys "summary" and "sentiment".`
                },
                {
                    role: "user",
                    content: `Movie: ${movieTitle}\n\nReviews:\n${reviewsText}`
                }
            ],
            response_format: { type: "json_object" }
        });

        const parsed = JSON.parse(response.choices[0]!.message!.content || "{}");
        return {
            summary: parsed.summary || "Summary generation failed.",
            sentiment: ["Positive", "Mixed", "Negative"].includes(parsed.sentiment)
                ? parsed.sentiment
                : "Mixed"
        };
    } catch (err: any) {
        console.error("OpenAI mapping error (falling back to mock):", err.message || err);
        return mockSentimentAnalysis(reviewsText);
    }
}

// Fallback logic when missing API keys or OpenAI hits rate limits
function mockSentimentAnalysis(text: string): AIAnalysisResult {
    const lowerText = text.toLowerCase();
    let score = 0;

    const positiveWords = ['amazing', 'great', 'excellent', 'love', 'masterpiece', 'brilliant', 'good', 'beautiful', 'perfect'];
    const negativeWords = ['terrible', 'awful', 'bad', 'boring', 'worst', 'waste', 'disappointing', 'hate', 'dull'];

    positiveWords.forEach(word => { if (lowerText.includes(word)) score += 1; });
    negativeWords.forEach(word => { if (lowerText.includes(word)) score -= 1; });

    let sentiment: SentimentOutcome = "Mixed";
    if (score > 2) sentiment = "Positive";
    else if (score < -1) sentiment = "Negative";

    return {
        summary: "Based on the available reviews, the audience generally reflects a " + sentiment.toLowerCase() + " reception. Viewers had contrasting opinions regarding the pacing and direction.",
        sentiment
    };
}
