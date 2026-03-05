"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Star, Calendar, Quote, AlertCircle, Film } from "lucide-react";
import Spinner from "@/components/ui/Spinner";
import { cn } from "@/lib/utils";
import { type AIAnalysisResult } from "@/lib/openai";
import { type MovieDetails } from "@/lib/tmdb";

interface Payload {
    details: MovieDetails;
    analysis: AIAnalysisResult;
}

export default function MoviePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const [data, setData] = useState<Payload | null>(null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchData() {
            try {
                const res = await fetch(`/api/movie?id=${id}`);
                if (!res.ok) {
                    const errData = await res.json();
                    throw new Error(errData.error || "Failed to fetch movie.");
                }
                const json = await res.json();
                setData(json);
            } catch (err: any) {
                setError(err.message || "An unknown error occurred");
            } finally {
                setLoading(false);
            }
        }
        fetchData();
    }, [id]);

    if (loading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-6 pb-32">
                <Spinner className="scale-150 mb-6" />
                <p className="text-zinc-400 animate-pulse text-lg tracking-wide uppercase">
                    Synthesizing Insights...
                </p>
            </div>
        );
    }

    if (error || !data) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
                <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
                <h2 className="text-2xl font-bold text-white mb-2">Something went wrong</h2>
                <p className="text-zinc-400 mb-6">{error || "Could not load data."}</p>
                <Link href="/" className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl transition-colors inline-flex items-center gap-2">
                    <ArrowLeft className="w-4 h-4" /> Back to Search
                </Link>
            </div>
        );
    }

    const { details, analysis } = data;

    const getSentimentColor = (sentiment: string) => {
        if (sentiment === "Positive") return "text-green-400 glow-positive bg-green-500/10";
        if (sentiment === "Negative") return "text-red-400 glow-negative bg-red-500/10";
        return "text-yellow-400 glow-mixed bg-yellow-500/10";
    };

    const sentimentStyle = getSentimentColor(analysis.sentiment);

    return (
        <div className="min-h-screen pb-24">
            {/* Background Poster Blur */}
            {details.poster_path && (
                <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none opacity-20">
                    <Image
                        src={`https://image.tmdb.org/t/p/w1280${details.poster_path}`}
                        alt="Backdrop"
                        fill
                        className="object-cover blur-[100px] scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-b from-zinc-950/50 via-zinc-950/80 to-zinc-950"></div>
                </div>
            )}

            <div className="relative z-10 max-w-6xl mx-auto px-6 pt-12">
                <Link href="/" className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors mb-8 group">
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    <span>New Search</span>
                </Link>

                <div className="grid grid-cols-1 lg:grid-cols-[350px_1fr] gap-12 items-start">

                    {/* Left Column - Poster */}
                    <motion.div
                        initial={{ opacity: 0, y: 20, rotateY: -10 }}
                        animate={{ opacity: 1, y: 0, rotateY: 0 }}
                        transition={{ duration: 0.6, ease: "easeOut" }}
                        className="perspective-1000"
                    >
                        <div className="relative aspect-[2/3] w-full rounded-2xl overflow-hidden shadow-2xl glass p-2 border border-white/10 group">
                            {details.poster_path ? (
                                <Image
                                    src={`https://image.tmdb.org/t/p/w500${details.poster_path}`}
                                    alt={details.title}
                                    fill
                                    sizes="(max-width: 768px) 100vw, 350px"
                                    className="object-cover rounded-xl transition-transform duration-700 group-hover:scale-105"
                                    priority
                                />
                            ) : (
                                <div className="w-full h-full bg-zinc-800 flex items-center justify-center rounded-xl">
                                    <Film className="w-16 h-16 text-zinc-600" />
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Right Column - Details & AI Summary */}
                    <div className="space-y-10">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="space-y-4"
                        >
                            <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white to-zinc-400 tracking-tight">
                                {details.title}
                            </h1>

                            <div className="flex flex-wrap items-center gap-4 text-sm font-medium">
                                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full glass text-zinc-300 hover:text-white hover:bg-zinc-800/80 hover:scale-105 transition-all cursor-default">
                                    <Calendar className="w-4 h-4" />
                                    <span>{details.release_date?.split('-')[0] || "Unknown"}</span>
                                </div>
                                <div className="flex items-center gap-1.5 px-3 py-1 rounded-full glass text-zinc-300 hover:text-white hover:bg-zinc-800/80 hover:scale-105 transition-all cursor-default group/rating">
                                    <Star className="w-4 h-4 text-yellow-500 group-hover/rating:drop-shadow-[0_0_8px_rgba(234,179,8,0.8)] transition-all" fill="currentColor" />
                                    <span>{details.vote_average?.toFixed(1) || "N/A"} / 10</span>
                                </div>
                            </div>

                            <p className="text-lg text-zinc-300 leading-relaxed max-w-3xl pt-2">
                                {details.overview}
                            </p>
                        </motion.div>

                        {/* AI Insight Card */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                            className={cn("p-[1px] rounded-2xl relative overflow-hidden transition-all duration-500 hover:scale-[1.02] hover:-translate-y-1 hover:shadow-2xl group/card cursor-default", getSentimentColor(analysis.sentiment))}
                        >
                            <div className="absolute inset-0 opacity-20 bg-gradient-to-br from-current to-transparent group-hover/card:opacity-30 transition-opacity duration-500"></div>
                            <div className="relative bg-zinc-950/80 backdrop-blur-xl p-8 rounded-2xl h-full flex flex-col gap-4 border border-white/5">
                                <div className="flex items-center justify-between border-b border-white/10 pb-4">
                                    <div className="flex items-center gap-2">
                                        <Quote className="w-5 h-5 opacity-70" />
                                        <h2 className="text-xl font-bold text-white tracking-wide">AI Audience Summary</h2>
                                    </div>
                                    <div className={cn("px-4 py-1.5 rounded-full text-sm font-bold tracking-wider uppercase border", sentimentStyle)}>
                                        {analysis.sentiment}
                                    </div>
                                </div>
                                <p className="text-zinc-300 leading-relaxed text-lg">
                                    {analysis.summary}
                                </p>
                            </div>
                        </motion.div>

                        {/* Top Cast */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ duration: 0.6, delay: 0.6 }}
                        >
                            <h3 className="text-xl font-bold text-white mb-6">Top Cast</h3>
                            <div className="flex gap-4 overflow-x-auto pb-4 snap-x no-scrollbar">
                                {details.cast.slice(0, 8).map((actor, idx) => (
                                    <div key={actor.id} className="min-w-[120px] snap-start group cursor-default">
                                        <div className="relative w-full aspect-square rounded-full overflow-hidden mb-3 border-2 border-transparent group-hover:border-zinc-400 group-hover:shadow-[0_0_15px_rgba(255,255,255,0.1)] transition-all duration-300 transform group-hover:-translate-y-1">
                                            {actor.profile_path ? (
                                                <Image
                                                    src={`https://image.tmdb.org/t/p/w185${actor.profile_path}`}
                                                    alt={actor.name}
                                                    fill
                                                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                                                />
                                            ) : (
                                                <div className="w-full h-full bg-zinc-800 flex items-center justify-center">
                                                    <span className="text-2xl font-bold text-zinc-600">{actor.name[0]}</span>
                                                </div>
                                            )}
                                        </div>
                                        <div className="text-center">
                                            <p className="text-sm font-semibold text-zinc-200 truncate" title={actor.name}>{actor.name}</p>
                                            <p className="text-xs text-zinc-500 truncate" title={actor.character}>{actor.character}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </motion.div>

                    </div>
                </div>
            </div>
        </div>
    );
}
