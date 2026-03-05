"use client";

import SearchBar from "@/components/SearchBar";
import { motion } from "framer-motion";

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 relative overflow-hidden">
      <div className="z-10 w-full max-w-4xl mx-auto text-center space-y-12">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="space-y-6"
        >
          <div className="inline-block relative">
            <div className="absolute inset-0 bg-blue-500/20 blur-2xl rounded-full"></div>
            <span className="relative inline-flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900/50 border border-zinc-800 text-sm text-zinc-300 mb-4 backdrop-blur-md">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
              AI-Powered Recommendations
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-white to-zinc-500 pb-2">
            Movie Insight Builder
          </h1>

          <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed">
            Enter an IMDb ID to unlock deep analytics, cast details, and AI-generated audience sentiment summaries. Let data drive your next watch.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        >
          <SearchBar />
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          variants={{
            hidden: { opacity: 0 },
            visible: {
              opacity: 1,
              transition: {
                staggerChildren: 0.2
              }
            }
          }}
          className="pt-12 flex overflow-x-auto snap-x no-scrollbar md:grid md:grid-cols-3 gap-6 text-left w-full max-w-5xl mx-auto pb-8 px-4 md:px-0"
        >
          {[
            { title: "Deep Metadata", desc: "Instantly fetch accurate details, posters, and cast straight from the source." },
            { title: "AI Analysis", desc: "Automated aggregation and summarization of audience reviews using OpenAI." },
            { title: "Sentiment Grading", desc: "Clear classification of movies into Positive, Mixed, or Negative experiences." },
          ].map((feature, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, scale: 0.95 },
                visible: { opacity: 1, scale: 1, transition: { duration: 0.6, ease: "easeOut" } }
              }}
              className="glass p-6 rounded-2xl transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_0_30px_rgba(255,255,255,0.05)] hover:border-zinc-700 cursor-default min-w-[85vw] sm:min-w-[300px] md:min-w-0 snap-center"
            >
              <h3 className="text-zinc-200 font-medium mb-2">{feature.title}</h3>
              <p className="text-zinc-500 text-sm">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>

      </div>
    </div>
  );
}
