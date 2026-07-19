// recommind-ai/frontend/src/components/SimilarityBadge.tsx

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface SimilarityBadgeProps {
  score: number; // 0.0 to 1.0
  size?: number;
}

export const SimilarityBadge: React.FC<SimilarityBadgeProps> = ({ score, size = 64 }) => {
  const percentage = Math.round(score * 100);
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const duration = 1000; // 1s
    const stepTime = Math.max(Math.floor(duration / (percentage || 1)), 10);
    
    if (percentage === 0) {
      setDisplayValue(0);
      return;
    }

    const timer = setInterval(() => {
      start += 1;
      setDisplayValue(start);
      if (start >= percentage) {
        clearInterval(timer);
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [percentage]);

  const radius = size * 0.4;
  const strokeWidth = size * 0.08;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (displayValue / 100) * circumference;

  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* SVG Circular Ring */}
      <svg className="transform -rotate-90" width={size} height={size}>
        {/* Track Ring */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="rgba(255, 255, 255, 0.05)"
          strokeWidth={strokeWidth}
        />
        {/* Progress Ring with Gradient */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="url(#similarityGradient)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
        {/* Definitions for Gradients */}
        <defs>
          <linearGradient id="similarityGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#8B5CF6" />
          </linearGradient>
        </defs>
      </svg>
      {/* Percentage Center Text */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xs font-bold text-white leading-none">
          {displayValue}%
        </span>
        <span className="text-[8px] uppercase tracking-wider text-zinc-400 font-semibold scale-75 mt-0.5">
          Match
        </span>
      </div>
    </div>
  );
};
