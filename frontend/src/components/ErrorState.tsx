// recommind-ai/frontend/src/components/ErrorState.tsx

import React from 'react';
import { AlertCircle, RefreshCw } from 'lucide-react';

interface ErrorStateProps {
  message: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ message, onRetry }) => {
  return (
    <div className="flex flex-col items-center justify-center p-8 rounded-2xl border border-rose-500/20 bg-rose-500/5 text-center max-w-md mx-auto my-6 shadow-xl">
      <div className="rounded-full bg-rose-500/10 p-3 text-rose-400">
        <AlertCircle className="h-8 w-8" />
      </div>
      <h3 className="mt-4 text-lg font-bold text-rose-400">Recommendation Engine Alert</h3>
      <p className="mt-2 text-sm text-zinc-400 leading-relaxed">
        {message || "We encountered an issue connecting to the RecomMind AI recommendation server. Please ensure the backend server is running."}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-2 text-sm font-semibold text-white hover:bg-white/10 hover:border-white/20 active:scale-95 transition-all duration-200 cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Retry Request
        </button>
      )}
    </div>
  );
};
