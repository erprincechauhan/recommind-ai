// recommind-ai/frontend/src/components/SelectedInterestsPanel.tsx

import React from 'react';
import { X, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface SelectedInterestsPanelProps {
  selectedInterests: string[];
  onRemoveInterest: (interest: string) => void;
  onSubmit: () => void;
  loading?: boolean;
}

export const SelectedInterestsPanel: React.FC<SelectedInterestsPanelProps> = ({
  selectedInterests,
  onRemoveInterest,
  onSubmit,
  loading = false,
}) => {
  const count = selectedInterests.length;
  const isEligible = count >= 3;

  return (
    <div className="rounded-2xl border border-white/10 bg-[#121626]/40 p-6 backdrop-blur-xl shadow-2xl">
      <div className="flex flex-col gap-5">
        <div>
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-blue-400" />
            Selected Interests
          </h3>
          <p className="mt-1 text-sm text-zinc-400">
            Select at least 3 interests to get personalized, explained recommendations.
          </p>
        </div>

        {/* Selected Interests List */}
        <div className="min-h-[60px] rounded-xl border border-dashed border-white/5 bg-black/10 p-4">
          {count === 0 ? (
            <div className="flex h-full items-center justify-center py-2 text-sm text-zinc-500 italic">
              No interests selected yet
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              <AnimatePresence>
                {selectedInterests.map((interest) => (
                  <motion.span
                    key={interest}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 pl-3 pr-2 py-1.5 text-xs font-semibold text-blue-300"
                  >
                    {interest}
                    <button
                      type="button"
                      onClick={() => onRemoveInterest(interest)}
                      className="rounded-full p-0.5 hover:bg-blue-500/20 text-blue-400 hover:text-white transition-colors duration-200 cursor-pointer"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </motion.span>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>

        {/* Progress & Info */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between text-sm">
            <span className="text-zinc-400 font-medium">Progress</span>
            <span className={`font-bold ${isEligible ? 'text-green-400' : 'text-blue-400'}`}>
              {count} selected (min 3)
            </span>
          </div>
          
          {/* Progress Bar */}
          <div className="h-2 w-full rounded-full bg-white/5 overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${
                isEligible 
                  ? 'bg-gradient-to-r from-blue-500 to-violet-500' 
                  : 'bg-blue-500'
              }`}
              initial={{ width: 0 }}
              animate={{ width: `${Math.min((count / 3) * 100, 100)}%` }}
              transition={{ type: 'spring', stiffness: 80, damping: 15 }}
            />
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-2">
          <button
            type="button"
            onClick={onSubmit}
            disabled={!isEligible || loading}
            className={`w-full flex items-center justify-center gap-2 rounded-xl py-3.5 font-bold shadow-xl transition-all duration-300 ${
              isEligible && !loading
                ? 'bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 text-white cursor-pointer active:scale-[0.99] shadow-blue-500/20 hover:shadow-blue-500/30'
                : 'bg-white/5 border border-white/5 text-zinc-500 cursor-not-allowed'
            }`}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Analyzing Interests...
              </span>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Get AI Recommendations
              </>
            )}
          </button>

          {!isEligible && (
            <div className="mt-3 flex items-center gap-2 text-xs text-amber-500 bg-amber-500/5 border border-amber-500/10 p-2.5 rounded-xl">
              <AlertCircle className="h-4 w-4 flex-shrink-0" />
              <span>Please select at least {3 - count} more interest{3 - count > 1 ? 's' : ''} to activate recommendations.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
