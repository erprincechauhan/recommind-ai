// recommind-ai/frontend/src/pages/ResourceDetails.tsx

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import type { Resource, RecommendationItem } from '../types';
import { RecommendationCard } from '../components/RecommendationCard';
import { ErrorState } from '../components/ErrorState';
import { 
  ArrowLeft, 
  ExternalLink, 
  Clock, 
  Star, 
  Tag, 
  Compass, 
  User, 
  Sparkles,
  Layers
} from 'lucide-react';

export const ResourceDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [resource, setResource] = useState<Resource | null>(null);
  const [similar, setSimilar] = useState<RecommendationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      fetchResourceAndRecommendations();
    }
  }, [id]);

  const fetchResourceAndRecommendations = async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      
      // 1. Fetch catalog to find resource details
      const catalogRes = await api.getResources({ page_size: 100 });
      const foundResource = catalogRes.resources.find(r => r.id === id);
      
      if (!foundResource) {
        throw new Error(`Resource with ID '${id}' not found in catalog.`);
      }
      setResource(foundResource);

      // 2. Fetch similar resources ("More like this")
      const recommendationsRes = await api.getSimilarRecommendations(id, 3);
      setSimilar(recommendationsRes.recommendations);
      
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve resource details.');
    } finally {
      setLoading(false);
    }
  };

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

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center">
        <div className="text-center flex flex-col items-center gap-3">
          <svg className="animate-spin h-10 w-10 text-blue-500" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          <span className="text-sm font-semibold text-zinc-400">Retrieving resource mapping vectors...</span>
        </div>
      </div>
    );
  }

  if (error || !resource) {
    return (
      <div className="container mx-auto px-4 py-16">
        <ErrorState message={error || 'Failed to display details.'} onRetry={fetchResourceAndRecommendations} />
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 z-10">
      
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-400 hover:text-white transition-colors duration-200 mb-6 cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back
      </button>

      {/* Main Details Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-16">
        
        {/* Left Side: Thumbnail Preview & Primary Actions */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="relative aspect-video w-full rounded-2xl bg-gradient-to-tr from-blue-900/40 via-indigo-900/40 to-violet-900/40 border border-white/10 flex items-center justify-center overflow-hidden shadow-2xl">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/5 via-transparent to-transparent opacity-40" />
            <Compass className="h-20 w-20 text-white/5 rotate-12" />
            <div className="text-center z-10 px-4">
              <span className="inline-flex items-center rounded-md bg-white/10 px-2.5 py-1 text-xs font-bold text-white uppercase tracking-wider backdrop-blur-md">
                {getResourceTypeIcon(resource.resource_type)}
              </span>
              <div className="mt-3 text-sm font-bold text-white/80">{resource.provider}</div>
            </div>
          </div>

          <a
            href={resource.url}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 py-4 text-sm font-bold text-white shadow-xl shadow-blue-500/25 hover:shadow-blue-500/35 active:scale-[0.99] transition-all duration-200"
          >
            Access Full Resource
            <ExternalLink className="h-4.5 w-4.5" />
          </a>
        </div>

        {/* Right Side: Meta Details & Description */}
        <div className="lg:col-span-8 rounded-2xl border border-white/5 bg-[#121626]/20 p-6 md:p-8 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-blue-400 bg-blue-500/10 px-3 py-1 rounded-full border border-blue-500/20">
              <Layers className="h-3.5 w-3.5" />
              {resource.category}
            </span>
            <span className={`inline-flex items-center gap-1 text-xs font-bold px-3 py-1 rounded-full border ${getDifficultyColor(resource.difficulty)}`}>
              {resource.difficulty}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-white leading-tight mb-3">
            {resource.title}
          </h1>

          {/* Author info */}
          {resource.author && (
            <div className="flex items-center gap-2 text-sm text-zinc-400 mb-6">
              <User className="h-4 w-4 text-zinc-500" />
              <span>Created by <strong className="text-zinc-200">{resource.author}</strong></span>
            </div>
          )}

          {/* Grid Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 border-y border-white/5 py-4 mb-6">
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Duration</span>
              <span className="text-sm font-semibold text-zinc-300 flex items-center gap-1.5 mt-0.5">
                <Clock className="h-4 w-4 text-zinc-400" />
                {resource.estimated_duration}
              </span>
            </div>
            {resource.rating > 0 && (
              <div className="flex flex-col gap-1">
                <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Rating</span>
                <span className="text-sm font-semibold text-zinc-300 flex items-center gap-1.5 mt-0.5">
                  <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
                  {resource.rating.toFixed(1)} / 5.0
                </span>
              </div>
            )}
            <div className="flex flex-col gap-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-zinc-500">Provider</span>
              <span className="text-sm font-semibold text-zinc-300 mt-0.5">
                {resource.provider}
              </span>
            </div>
          </div>

          {/* Long Description */}
          <div className="mb-6">
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2">Description</h3>
            <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">
              {resource.description}
            </p>
          </div>

          {/* Resource Tags */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 mb-2.5">Vocabulary Tags</h3>
            <div className="flex flex-wrap gap-2">
              {resource.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1 rounded-lg bg-white/5 border border-white/10 px-3 py-1.5 text-xs text-zinc-300 font-medium"
                >
                  <Tag className="h-3.5 w-3.5 text-zinc-500" />
                  {tag}
                </span>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Similar Resources Section ("More like this") */}
      <div className="border-t border-white/5 pt-12">
        <h3 className="text-xl font-extrabold text-white flex items-center gap-2 mb-6">
          <Sparkles className="h-5 w-5 text-blue-400" />
          More Like This
        </h3>
        
        {similar.length === 0 ? (
          <p className="text-sm text-zinc-500 italic">No similar resources found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {similar.map((item) => (
              <RecommendationCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
