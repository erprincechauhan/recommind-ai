// recommind-ai/frontend/src/components/LoadingSkeleton.tsx

import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
      {[1, 2, 3].map((i) => (
        <div 
          key={i} 
          className="flex flex-col justify-between rounded-2xl border border-white/5 bg-[#121626]/20 p-5 overflow-hidden animate-pulse"
        >
          <div className="flex flex-col gap-4">
            {/* Image Placeholder */}
            <div className="h-28 w-full rounded-xl bg-white/5" />
            
            {/* Title Placeholder */}
            <div className="h-5 w-2/3 rounded bg-white/5" />
            
            {/* Provider Placeholder */}
            <div className="h-3 w-1/3 rounded bg-white/5" />
            
            {/* Description Lines */}
            <div className="flex flex-col gap-2">
              <div className="h-3.5 w-full rounded bg-white/5" />
              <div className="h-3.5 w-5/6 rounded bg-white/5" />
            </div>

            {/* Explanation box placeholder */}
            <div className="h-16 w-full rounded-xl bg-white/5 mt-2" />
          </div>
          
          {/* Action buttons placeholder */}
          <div className="flex gap-3 mt-6">
            <div className="h-10 flex-1 rounded-xl bg-white/5" />
            <div className="h-10 flex-1 rounded-xl bg-white/5" />
          </div>
        </div>
      ))}
    </div>
  );
};
