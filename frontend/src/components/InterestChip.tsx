// recommind-ai/frontend/src/components/InterestChip.tsx

import React from 'react';
import { Plus, Check } from 'lucide-react';
import { motion } from 'framer-motion';

interface InterestChipProps {
  label: string;
  selected: boolean;
  onToggle: () => void;
}

export const InterestChip: React.FC<InterestChipProps> = ({ label, selected, onToggle }) => {
  return (
    <motion.button
      type="button"
      onClick={onToggle}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border transition-all duration-300 cursor-pointer ${
        selected
          ? 'bg-gradient-to-r from-blue-600/20 to-violet-600/20 border-blue-500 text-white shadow-lg shadow-blue-500/10'
          : 'bg-white/[0.02] border-white/10 text-zinc-400 hover:text-white hover:border-white/20 hover:bg-white/[0.04]'
      }`}
    >
      <span>{label}</span>
      <span className={`transition-transform duration-300 ${selected ? 'rotate-0 text-blue-400' : 'rotate-45 text-zinc-500'}`}>
        {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
      </span>
    </motion.button>
  );
};
