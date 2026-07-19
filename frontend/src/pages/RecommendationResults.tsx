// recommind-ai/frontend/src/pages/RecommendationResults.tsx

import React, { useEffect, useState } from 'react';
import { useLocation, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { RecommendationItem } from '../types';
import { RecommendationCard } from '../components/RecommendationCard';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { Sparkles, ArrowLeft, Sliders, RefreshCw } from 'lucide-react';
import { motion } from 'framer-motion';

export const RecommendationResults: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  
  // Extract interests from router state
  const selectedInterests = location.state?.selectedInterests as string[] | undefined;
  
  const [recommendations, setRecommendations] = useState<RecommendationItem[]>([]);
  const [fallback, setFallback] = useState(false);
  const [limit, setLimit] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedInterests || selectedInterests.length < 3) {
      // Force redirect back to selection if accessed directly
      navigate('/select-interests');
      return;
    }
    
    fetchRecommendations();
  }, [selectedInterests, limit]);

  const fetchRecommendations = async () => {
    if (!selectedInterests) return;
    try {
      setLoading(true);
      setError(null);
      const res = await api.getRecommendations(selectedInterests, limit);
      setRecommendations(res.recommendations);
      setFallback(res.fallback);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch recommendations from the AI engine.');
    } finally {
      setLoading(false);
    }
  };

  if (!selectedInterests || selectedInterests.length < 3) {
    return null; // Redirecting
  }

  return (
    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 z-10">
      
      {/* Top Breadcrumb & Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-5 mb-8 border-b border-white/5 pb-6">
        <div className="flex flex-col gap-2">
          <Link
            to="/select-interests"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors duration-200"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Interest Selection
          </Link>
          <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <Sparkles className="h-7 w-7 text-blue-400" />
            AI Recommendations
          </h2>
          <div className="flex flex-wrap gap-1.5 mt-1">
            <span className="text-xs text-zinc-500 font-medium self-center mr-1">Matching for:</span>
            {selectedInterests.map((interest) => (
              <span
                key={interest}
                className="inline-flex items-center rounded bg-white/5 border border-white/10 px-2 py-0.5 text-xs text-zinc-300 font-medium"
              >
                {interest}
              </span>
            ))}
          </div>
        </div>

        {/* Limit Settings */}
        <div className="flex items-center gap-3 bg-[#121626]/40 border border-white/5 rounded-xl px-4 py-3 backdrop-blur-md">
          <Sliders className="h-4 w-4 text-zinc-500" />
          <span className="text-xs text-zinc-400 font-semibold whitespace-nowrap">Show Limit:</span>
          <select
            value={limit}
            onChange={(e) => setLimit(Number(e.target.value))}
            className="bg-zinc-900 border border-white/10 text-white rounded-lg text-xs font-bold px-2 py-1 focus:outline-none focus:border-blue-500"
          >
            {[3, 5, 8, 12, 16, 20].map((num) => (
              <option key={num} value={num}>
                {num} items
              </option>
            ))}
          </select>
          <button
            onClick={fetchRecommendations}
            disabled={loading}
            className="p-1 hover:bg-white/5 rounded text-zinc-400 hover:text-white transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Recommendations Body */}
      {loading ? (
        <LoadingSkeleton />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchRecommendations} />
      ) : (
        <div className="flex flex-col gap-6">
          {/* Fallback Empty/Low-score State Alert */}
          {fallback && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <EmptyState isFallback={true} />
            </motion.div>
          )}

          {/* Cards Grid */}
          {recommendations.length === 0 ? (
            <div className="py-20 text-center">
              <EmptyState 
                title="Catalog is Empty" 
                description="No resources were found in the recommind database catalog. Please make sure the JSON dataset has seeds."
              />
            </div>
          ) : (
            <motion.div 
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
              initial="hidden"
              animate="visible"
              variants={{
                visible: {
                  transition: {
                    staggerChildren: 0.08
                  }
                }
              }}
            >
              {recommendations.map((item) => (
                <motion.div
                  key={item.id}
                  variants={{
                    hidden: { opacity: 0, y: 20 },
                    visible: { opacity: 1, y: 0 }
                  }}
                  transition={{ type: 'spring', stiffness: 100, damping: 18 }}
                >
                  <RecommendationCard item={item} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
};
