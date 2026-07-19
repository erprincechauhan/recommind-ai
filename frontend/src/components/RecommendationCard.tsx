// recommind-ai/frontend/src/components/RecommendationCard.tsx

import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, Clock, Star, Tag, Compass, User } from 'lucide-react';
import type { RecommendationItem } from '../types';
import { SimilarityBadge } from './SimilarityBadge';
import { ExplanationStrip } from './ExplanationStrip';

interface RecommendationCardProps {
  item: RecommendationItem;
}

export const RecommendationCard: React.FC<RecommendationCardProps> = ({ item }) => {
  // Map difficulty level to CSS colors
  const getDifficultyColor = (diff: string) => {
    switch (diff.toLowerCase()) {
      case 'beginner':
        return 'text-green-400 bg-green-500/10 border-green-500/20';
      case 'intermediate':
        return 'text-blue-400 bg-blue-500/10 border-blue-500/20';
      case 'advanced':
        return 'text-purple-400 bg-purple-500/10 border-purple-500/20';
      default:
        return 'text-zinc-400 bg-zinc-500/10 border-zinc-500/20';
    }
  };

  const getResourceTypeIcon = (type: string) => {
    return type.replace('_', ' ').toUpperCase();
  };

  // Generate a seed-based gradient background for thumbnail
  const getThumbnailGradient = (id: string) => {
    const gradients = [
      'from-blue-900/60 to-indigo-900/60',
      'from-violet-900/60 to-purple-900/60',
      'from-emerald-900/60 to-teal-900/60',
      'from-cyan-900/60 to-blue-900/60',
      'from-rose-900/60 to-pink-900/60'
    ];
    const index = parseInt(id.replace(/[^\d]/g, '') || '0') % gradients.length;
    return gradients[index];
  };

  return (
    <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#121626]/30 backdrop-blur-md hover:bg-[#121626]/50 hover:border-white/20 hover:shadow-2xl hover:shadow-blue-500/5 transition-all duration-300">
      
      {/* Upper Area: Image Overlay, Badges */}
      <div>
        {/* Card Thumbnail */}
        <div className={`relative h-32 w-full bg-gradient-to-tr ${getThumbnailGradient(item.id)} flex items-center justify-center overflow-hidden border-b border-white/5`}>
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/10 via-transparent to-transparent opacity-40" />
          
          {/* Subtle logo pattern behind */}
          <Compass className="h-16 w-16 text-white/5 absolute -bottom-2 -left-2 rotate-12 group-hover:scale-110 group-hover:rotate-45 transition-transform duration-500" />
          
          <div className="z-10 text-center px-4">
            <span className="inline-flex items-center rounded-md bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white uppercase tracking-wider backdrop-blur-md">
              {getResourceTypeIcon(item.resource_type)}
            </span>
            <div className="mt-2 text-xs font-semibold text-white/70 tracking-wide">{item.provider}</div>
          </div>

          {/* Similarity Badge Overlay - Top Right Corner */}
          <div className="absolute top-3 right-3 z-20 rounded-full bg-black/40 p-1 backdrop-blur-md border border-white/10 shadow-lg group-hover:scale-105 transition-transform duration-300">
            <SimilarityBadge score={item.similarity} size={54} />
          </div>
        </div>

        {/* Card Details */}
        <div className="p-5 flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">
              {item.category}
            </span>
            <span className="text-zinc-600">•</span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${getDifficultyColor(item.difficulty)}`}>
              {item.difficulty}
            </span>
          </div>

          {/* Title */}
          <Link to={`/resource/${item.id}`} className="hover:underline">
            <h4 className="text-base font-bold text-white leading-snug line-clamp-1 group-hover:text-blue-400 transition-colors duration-200">
              {item.title}
            </h4>
          </Link>

          {/* Author */}
          {item.author && (
            <div className="flex items-center gap-1.5 text-xs text-zinc-400">
              <User className="h-3.5 w-3.5 text-zinc-500" />
              <span className="line-clamp-1">{item.author}</span>
            </div>
          )}

          {/* Text Summary */}
          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
            {item.description}
          </p>

          {/* Stats: Duration & Rating */}
          <div className="flex items-center justify-between border-t border-white/5 pt-3 text-xs text-zinc-400">
            <div className="flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-zinc-500" />
              <span>{item.estimated_duration}</span>
            </div>
            
            {item.rating > 0 && (
              <div className="flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-amber-500 text-amber-500" />
                <span className="font-bold text-zinc-300">{item.rating.toFixed(1)}</span>
              </div>
            )}
          </div>

          {/* Dynamic Tags */}
          <div className="flex flex-wrap gap-1.5 pt-1">
            {item.tags.slice(0, 3).map((tag, idx) => (
              <span key={idx} className="inline-flex items-center gap-1 text-[10px] text-zinc-400 bg-white/5 px-2 py-1 rounded-md">
                <Tag className="h-2.5 w-2.5 text-zinc-500" />
                {tag}
              </span>
            ))}
            {item.tags.length > 3 && (
              <span className="text-[10px] text-zinc-500 px-1 py-1 font-semibold">
                +{item.tags.length - 3} more
              </span>
            )}
          </div>

          {/* XAI Explanation Strip */}
          <div className="mt-2">
            <ExplanationStrip explanation={item.explanation} matchedTerms={item.matched_terms} />
          </div>
        </div>
      </div>

      {/* Action Buttons Footer */}
      <div className="p-5 pt-0 flex gap-2.5">
        <Link
          to={`/resource/${item.id}`}
          className="flex-1 inline-flex items-center justify-center rounded-xl bg-white/5 border border-white/10 px-3 py-2.5 text-xs font-semibold text-white hover:bg-white/10 hover:border-white/20 active:scale-95 transition-all duration-200"
        >
          More Details
        </Link>
        <a
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 px-3 py-2.5 text-xs font-bold text-white shadow-md shadow-blue-500/20 hover:shadow-blue-500/30 active:scale-95 transition-all duration-200"
        >
          Open Resource
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  );
};
