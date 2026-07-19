// recommind-ai/frontend/src/pages/InterestSelection.tsx

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { CategoryGroup } from '../types';
import { InterestChip } from '../components/InterestChip';
import { SelectedInterestsPanel } from '../components/SelectedInterestsPanel';
import { ErrorState } from '../components/ErrorState';
import { Sparkles, Tag } from 'lucide-react';
import { motion } from 'framer-motion';

export const InterestSelection: React.FC = () => {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<CategoryGroup[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchTaxonomy();
  }, []);

  const fetchTaxonomy = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getCategories();
      setCategories(res.categories);
    } catch (err: any) {
      setError(err.message || 'Failed to load interest categories taxonomy.');
    } finally {
      setLoading(false);
    }
  };

  const handleToggleInterest = (interest: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const handleRemoveInterest = (interest: string) => {
    setSelectedInterests((prev) => prev.filter((i) => i !== interest));
  };

  const handleSubmit = () => {
    if (selectedInterests.length < 3) return;
    // Route to recommendations results page, passing selection in state
    navigate('/recommendations', { state: { selectedInterests } });
  };

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <div className="text-center flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm font-semibold text-zinc-400">Loading taxonomy matrix...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-16">
        <ErrorState message={error} onRetry={fetchTaxonomy} />
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 z-10">
      
      {/* Page Header */}
      <div className="flex flex-col gap-2.5 mb-10 text-center md:text-left">
        <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center justify-center md:justify-start gap-2">
          <Sparkles className="h-7 w-7 text-blue-400" />
          Select Your Focus Areas
        </h2>
        <p className="text-zinc-400 max-w-2xl text-sm leading-relaxed">
          Choose topics you want to learn. Our Content-Based Filtering engine maps these tokens against our entire resource library to output custom vectors.
        </p>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Taxonomy list */}
        <div className="lg:col-span-8 flex flex-col gap-6">
          {categories.map((categoryGroup, index) => (
            <motion.div
              key={categoryGroup.group}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.08 }}
              className="rounded-2xl border border-white/5 bg-[#121626]/20 p-6 backdrop-blur-md"
            >
              <h3 className="text-base font-bold text-white flex items-center gap-2 mb-4 border-b border-white/5 pb-2.5">
                <Tag className="h-4.5 w-4.5 text-blue-400" />
                {categoryGroup.group}
              </h3>
              
              <div className="flex flex-wrap gap-2.5">
                {categoryGroup.interests.map((interest) => (
                  <InterestChip
                    key={interest}
                    label={interest}
                    selected={selectedInterests.includes(interest)}
                    onToggle={() => handleToggleInterest(interest)}
                  />
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Right Side: Sticky selection sidebar */}
        <div className="lg:col-span-4 lg:sticky lg:top-24">
          <SelectedInterestsPanel
            selectedInterests={selectedInterests}
            onRemoveInterest={handleRemoveInterest}
            onSubmit={handleSubmit}
          />
        </div>

      </div>
    </div>
  );
};
