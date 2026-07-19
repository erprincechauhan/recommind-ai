// recommind-ai/frontend/src/components/ExplanationStrip.tsx

import React from 'react';
import { Lightbulb } from 'lucide-react';

interface ExplanationStripProps {
  explanation: string;
  matchedTerms: string[];
}

export const ExplanationStrip: React.FC<ExplanationStripProps> = ({ explanation, matchedTerms }) => {
  return (
    <div className="rounded-xl bg-white/[0.02] border border-white/5 p-4 flex flex-col gap-3">
      <div className="flex gap-2.5 items-start">
        <div className="rounded-lg bg-blue-500/10 p-1.5 text-blue-400 mt-0.5">
          <Lightbulb className="h-4 w-4" />
        </div>
        <p className="text-sm font-medium text-zinc-300 leading-relaxed">
          {explanation}
        </p>
      </div>

      {matchedTerms.length > 0 && (
        <div className="flex flex-wrap gap-1.5 items-center pl-9">
          <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Key Overlaps:</span>
          {matchedTerms.map((term, i) => (
            <span
              key={i}
              className="inline-flex items-center rounded-md bg-blue-500/5 border border-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-blue-300/90"
            >
              {term}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
