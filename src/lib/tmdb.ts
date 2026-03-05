const TMDB_API_KEY = process.env.TMDB_API_KEY;
const BASE_URL = "https://api.themoviedb.org/3";

export interface MovieDetails {
    id: number;
    title: string;
    overview: string;
    release_date: string;
    poster_path: string | null;
    vote_average: number;
    cast: { id: number; name: string; character: string; profile_path: string | null }[];
    reviews: { author: string; content: string }[];
}

// Retry logic wrapper to handle Node 18+ undici ECONNRESET bugs
async function fetchWithRetry(url: string, retries = 3): Promise<any> {
    for (let i = 0; i < retries; i++) {
        try {
            const res = await fetch(url, {
                headers: {
                    'Accept': 'application/json',
                    'User-Agent': 'MovieInsightBuilder/1.0',
                    'Connection': 'keep-alive'
                }
            });
            if (!res.ok) throw new Error(`TMDB HTTP error ${res.status}`);
            return await res.json();
        } catch (err: any) {
            if (i === retries - 1) throw err;
            await new Promise(resolve => setTimeout(resolve, 500 * (i + 1)));
        }
    }
}

export async function fetchMovieByImdbId(imdbId: string): Promise<MovieDetails | null> {
    if (!TMDB_API_KEY) throw new Error("TMDB_API_KEY is not configured");

    // Step 1: Find internal TMDB ID from IMDb ID
    const findData = await fetchWithRetry(`${BASE_URL}/find/${imdbId}?api_key=${TMDB_API_KEY}&external_source=imdb_id`);
    const movieMeta = findData.movie_results?.[0];

    if (!movieMeta) return null;

    const tmdbId = movieMeta.id;

    // Step 2: Fetch full details, credits, and reviews in parallel
    const [details, credits, reviewsData] = await Promise.all([
        fetchWithRetry(`${BASE_URL}/movie/${tmdbId}?api_key=${TMDB_API_KEY}`),
        fetchWithRetry(`${BASE_URL}/movie/${tmdbId}/credits?api_key=${TMDB_API_KEY}`),
        fetchWithRetry(`${BASE_URL}/movie/${tmdbId}/reviews?api_key=${TMDB_API_KEY}`)
    ]);

    return {
        id: details.id,
        title: details.title,
        overview: details.overview,
        release_date: details.release_date,
        poster_path: details.poster_path,
        vote_average: details.vote_average,
        cast: credits.cast?.slice(0, 10).map((c: any) => ({
            id: c.id,
            name: c.name,
            character: c.character,
            profile_path: c.profile_path
        })) || [],
        reviews: reviewsData.results?.slice(0, 20).map((r: any) => ({
            author: r.author,
            content: r.content
        })) || []
    };
}
