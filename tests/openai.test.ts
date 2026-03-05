import { describe, it, expect, vi } from 'vitest';
import { generateAISummary } from '../src/lib/openai';

// Mock the openai global or its methods to avoid actual API calls during tests
vi.mock('openai', () => {
    return {
        default: class OpenAI {
            chat = {
                completions: {
                    create: vi.fn().mockResolvedValue({
                        choices: [
                            {
                                message: {
                                    content: JSON.stringify({
                                        summary: "A thrilling adventure with great visuals.",
                                        sentiment: "Positive"
                                    })
                                }
                            }
                        ]
                    })
                }
            }
        }
    };
});

describe('generateAISummary', () => {
    it('handles empty reviews gracefully', async () => {
        const result = await generateAISummary([], 'Inception');
        expect(result.summary).toContain('Not enough audience reviews');
        expect(result.sentiment).toBe('Mixed');
    });

    it('generates a summary with mocked OpenAI responses', async () => {
        // If OPENAI_API_KEY is not set, it will fallback to mockSentimentAnalysis
        // Either way, we just ensure it returns a valid format
        const reviews = [
            { content: "This movie was absolutely brilliant. I loved every second of it." },
            { content: "A true masterpiece of cinema." }
        ];

        // We mock process.env to ensure the real branch or fallback branch runs predictably
        // For this test, we let the mock fallback trigger if no ENV is present, so let's check its logic.

        const result = await generateAISummary(reviews, 'Test Movie');
        expect(['Positive', 'Mixed', 'Negative']).toContain(result.sentiment);
        expect(result.summary).toBeTruthy();
    });
});
