import { NextResponse } from "next/server";
import { fetchMovieByImdbId } from "@/lib/tmdb";
import { generateAISummary } from "@/lib/openai";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ error: "IMDb ID is required" }, { status: 400 });
        }

        // 1. Fetch from TMDB
        const movieData = await fetchMovieByImdbId(id);

        if (!movieData) {
            return NextResponse.json({ error: "Movie not found. Ensure ID is correct." }, { status: 404 });
        }

        // 2. Process AI Sentiment Summary
        const aiAnalysis = await generateAISummary(movieData.reviews, movieData.title);

        // 3. Return Combined Payload
        return NextResponse.json({
            details: movieData,
            analysis: aiAnalysis
        });

    } catch (error: any) {
        console.error("API Route Error:", error);
        return NextResponse.json(
            { error: error.message || "Internal server error" },
            { status: 500 }
        );
    }
}
