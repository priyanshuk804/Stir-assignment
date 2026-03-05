"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search, AlertCircle } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { isValidImdbId, cn } from "@/lib/utils";

export default function SearchBar({ className }: { className?: string }) {
    const [query, setQuery] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const id = query.trim();

        if (!id) {
            setError("Please enter an IMDb ID");
            return;
        }

        if (!isValidImdbId(id)) {
            setError("Invalid format. Use 'tt' followed by 7-8 digits (e.g. tt0133093)");
            return;
        }

        setError("");
        setIsLoading(true);
        // Navigate to the movie details page
        router.push(`/movie/${id}`);
    };

    return (
        <div className={cn("w-full max-w-xl mx-auto", className)}>
            <form onSubmit={handleSubmit} className="relative group">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-2xl blur-xl transition-all duration-300 group-hover:blur-2xl opacity-50"></div>

                <div className="relative flex items-center bg-zinc-900/80 backdrop-blur-md border border-zinc-800 rounded-2xl overflow-hidden focus-within:border-zinc-700 transition-colors shadow-2xl">
                    <div className="pl-4 pr-2 text-zinc-400">
                        <Search className="w-5 h-5" />
                    </div>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            if (error) setError("");
                        }}
                        placeholder="Enter IMDb ID (e.g. tt0133093)..."
                        className="w-full py-4 pr-4 bg-transparent text-zinc-100 placeholder:text-zinc-500 outline-none text-lg"
                        disabled={isLoading}
                    />
                    <div className="pr-2">
                        <button
                            type="submit"
                            disabled={isLoading || !query.trim()}
                            className="px-6 py-2 bg-zinc-100 text-zinc-900 font-medium rounded-xl hover:bg-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[100px]"
                        >
                            {isLoading ? (
                                <div className="w-5 h-5 border-2 border-zinc-900/30 border-t-zinc-900 rounded-full animate-spin" />
                            ) : (
                                "Search"
                            )}
                        </button>
                    </div>
                </div>
            </form>

            <AnimatePresence>
                {error && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex items-center gap-2 mt-3 text-red-400 text-sm px-2"
                    >
                        <AlertCircle className="w-4 h-4" />
                        <span>{error}</span>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
