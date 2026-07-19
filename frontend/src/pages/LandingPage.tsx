// recommind-ai/frontend/src/pages/LandingPage.tsx

import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, Sparkles, Layers, ShieldCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export const LandingPage: React.FC = () => {
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15, delayChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 100 } }
  };

  return (
    <div className="relative overflow-hidden min-h-[calc(100vh-4rem)] flex items-center py-16 sm:py-24">
      {/* Background glow effects */}
      <div className="absolute inset-0 bg-[#0B0D19]" />
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-blue-500/10 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-96 h-96 rounded-full bg-purple-500/10 blur-[120px] pointer-events-none" />
      
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full z-10">
        <motion.div 
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {/* Text Section */}
          <div className="lg:col-span-7 flex flex-col gap-6 text-center lg:text-left">
            <motion.div variants={itemVariants} className="inline-flex self-center lg:self-start items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3.5 py-1.5 text-xs font-bold text-blue-400">
              <Sparkles className="h-3.5 w-3.5" />
              Content-Based Filtering v3.0
            </motion.div>

            <motion.h1 variants={itemVariants} className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
              Discover the right learning resource, backed by{' '}
              <span className="bg-gradient-to-r from-blue-400 via-blue-500 to-violet-500 bg-clip-text text-transparent">
                Explainable AI
              </span>
            </motion.h1>

            <motion.p variants={itemVariants} className="text-base sm:text-lg text-zinc-400 max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Skip endless searches. Select your core interests and our local vector-similarity engine matches you directly with top books, official documentation, courses, and coding practice platforms—explaining exactly why each resource fits your learning goals.
            </motion.p>

            <motion.div variants={itemVariants} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start items-center mt-4">
              <Link
                to="/select-interests"
                className="group w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-6 py-4 text-base font-bold text-white shadow-xl shadow-blue-500/20 hover:from-blue-500 hover:to-violet-500 hover:shadow-blue-500/35 active:scale-98 transition-all duration-200"
              >
                Find Recommendations
                <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/resources"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-white/5 border border-white/10 px-6 py-4 text-base font-semibold text-white hover:bg-white/10 hover:border-white/20 active:scale-98 transition-all duration-200"
              >
                Browse Resource Catalog
              </Link>
            </motion.div>
          </div>

          {/* Features Grid Panel */}
          <motion.div 
            className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4"
            variants={itemVariants}
          >
            {/* Feature 1 */}
            <div className="rounded-2xl border border-white/5 bg-[#121626]/20 p-6 backdrop-blur-md">
              <div className="h-10 w-10 rounded-lg bg-blue-500/10 text-blue-400 p-2 flex items-center justify-center mb-4">
                <Layers className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-white">TF-IDF Vector Space</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Interests and catalogs are projected into a shared vocabulary, capturing thematic alignment mathematically.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="rounded-2xl border border-white/5 bg-[#121626]/20 p-6 backdrop-blur-md">
              <div className="h-10 w-10 rounded-lg bg-violet-500/10 text-violet-400 p-2 flex items-center justify-center mb-4">
                <Compass className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-white">Cosine Similarity</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Vector space math scores resource matches precisely between 0% and 100%, invariant of word counts.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="rounded-2xl border border-white/5 bg-[#121626]/20 p-6 backdrop-blur-md">
              <div className="h-10 w-10 rounded-lg bg-emerald-500/10 text-emerald-400 p-2 flex items-center justify-center mb-4">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-white">AI Explanations (XAI)</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                Inspect vector weight products to display exactly which chosen tags drove the similarity rating.
              </p>
            </div>

            {/* Feature 4 */}
            <div className="rounded-2xl border border-white/5 bg-[#121626]/20 p-6 backdrop-blur-md">
              <div className="h-10 w-10 rounded-lg bg-rose-500/10 text-rose-400 p-2 flex items-center justify-center mb-4">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <h3 className="text-base font-bold text-white">Stateless & Secure</h3>
              <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
                No tracking cookies, logs, or databases. Input is processed instantly in memory and discarded.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
};
