// recommind-ai/frontend/src/components/EmptyState.tsx

import React from 'react';
import { HelpCircle, CornerRightDown } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  isFallback?: boolean;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title = "No Exact Matches Found",
  description = "We couldn't find any resources that strongly match all your selected interests. Below are some of our overall most popular resources instead.",
  isFallback = false
}) => {
  return (
    <div className={`w-full rounded-2xl border p-6 flex flex-col md:flex-row items-center gap-4 text-left transition-all duration-300 ${
      isFallback
        ? 'border-amber-500/20 bg-amber-500/5'
        : 'border-white/5 bg-[#121626]/20'
    }`}>
      <div className={`rounded-xl p-3 flex-shrink-0 ${isFallback ? 'bg-amber-500/10 text-amber-400' : 'bg-zinc-500/10 text-zinc-400'}`}>
        <HelpCircle className="h-6 w-6" />
      </div>
      <div>
        <h4 className={`text-base font-bold flex items-center gap-2 ${isFallback ? 'text-amber-400' : 'text-zinc-300'}`}>
          {title}
          {isFallback && <CornerRightDown className="h-4 w-4 animate-bounce" />}
        </h4>
        <p className="mt-1 text-sm text-zinc-400 leading-relaxed max-w-2xl">
          {description}
        </p>
      </div>
    </div>
  );
};
