import { NextResponse } from "next/server";
import OpenAI from "openai";
import { buildFallbackInsights, type SentimentInsights } from "@/lib/sentiment";

const TMDB_API_BASE = "https://api.themoviedb.org/3";

const imdbIdRegex = /^tt\d{7,8}$/i;

function getOpenAIClient() {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  return new OpenAI({ apiKey });
}

async function fetchJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, init);
  if (!res.ok) {
    throw new Error(`Request failed with ${res.status} for ${url}`);
  }
  return (await res.json()) as T;
}

async function getTmdbMovieByImdbId(imdbId: string, signal?: AbortSignal) {
  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error("TMDB_API_KEY is not configured");
  }

  const findUrl = `${TMDB_API_BASE}/find/${imdbId}?api_key=${apiKey}&external_source=imdb_id`;
  const find = await fetchJson<{
    movie_results: Array<{ id: number }>;
  }>(findUrl, { signal });

  const movie = find.movie_results[0];
  if (!movie) {
    throw new Error("Movie not found on TMDB for given IMDb ID");
  }

  const movieId = movie.id;

  const detailsUrl = `${TMDB_API_BASE}/movie/${movieId}?api_key=${apiKey}&append_to_response=credits`;
  const reviewsUrl = `${TMDB_API_BASE}/movie/${movieId}/reviews?api_key=${apiKey}`;

  const [details, reviews] = await Promise.all([
    fetchJson<{
      title: string;
      overview: string;
      poster_path: string | null;
      release_date: string | null;
      vote_average: number;
      vote_count: number;
      credits?: {
        cast?: Array<{ name: string; character?: string }>;
      };
    }>(detailsUrl, { signal }),
    fetchJson<{
      results: Array<{ author: string; content: string }>;
    }>(reviewsUrl, { signal }),
  ]);

  return { details, reviews };
}

async function generateInsightsWithAI(
  movieTitle: string,
  reviews: string[],
): Promise<SentimentInsights | null> {
  if (!reviews.length) return null;

  const client = getOpenAIClient();
  if (!client) return null;

  const truncatedReviews = reviews.slice(0, 5);
  const prompt = [
    `You are an expert movie critic summarizing audience reviews.`,
    `Movie: "${movieTitle}"`,
    ``,
    `Here are some audience reviews:`,
    ...truncatedReviews.map((r, i) => `Review ${i + 1}: ${r}`),
    ``,
    `1) Provide a concise 2–3 sentence summary of overall audience sentiment.`,
    `2) List 3–6 key themes as short phrases (no numbering).`,
    `3) Classify overall sentiment strictly as one of: Positive, Mixed, Negative.`,
    ``,
    `Respond in JSON with the shape:`,
    `{"summary": string, "themes": string[], "overall": "Positive" | "Mixed" | "Negative"}`,
  ].join("\n");

  const completion = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [{ role: "user", content: prompt }],
  });

  const text = completion.choices[0]?.message?.content || "{}";

  try {
    const parsed = JSON.parse(text) as SentimentInsights;
    if (!parsed.summary || !parsed.overall) {
      throw new Error("Missing required keys in AI response");
    }
    return {
      overall: parsed.overall,
      summary: parsed.summary,
      themes: parsed.themes ?? [],
    };
  } catch {
    return null;
  }
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ imdbId: string }> },
) {
  try {
    const { imdbId } = await params;

    if (!imdbIdRegex.test(imdbId)) {
      return NextResponse.json(
        { error: "Invalid IMDb ID format. Expected like tt0133093." },
        { status: 400 },
      );
    }

    const controller = new AbortController();
    const { details, reviews } = await getTmdbMovieByImdbId(
      imdbId,
      controller.signal,
    );

    const reviewTexts = reviews.results.map((r) => r.content).filter(Boolean);

    const insights =
      (await generateInsightsWithAI(details.title, reviewTexts)) ??
      buildFallbackInsights(reviewTexts);

    const cast =
      details.credits?.cast?.slice(0, 10).map((c) => ({
        name: c.name,
        character: c.character,
      })) ?? [];

    const posterUrl = details.poster_path
      ? `https://image.tmdb.org/t/p/w500${details.poster_path}`
      : null;

    const releaseYear = details.release_date
      ? new Date(details.release_date).getFullYear()
      : null;

    return NextResponse.json({
      imdbId,
      title: details.title,
      year: releaseYear,
      rating: details.vote_average,
      ratingCount: details.vote_count,
      posterUrl,
      cast,
      plot: details.overview,
      reviewsSampleCount: reviewTexts.length,
      insights,
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unexpected error while fetching movie data.",
      },
      { status: 500 },
    );
  }
}

