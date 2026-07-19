// recommind-ai/frontend/src/pages/CatalogExplore.tsx

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import type { Resource } from '../types';
import { ErrorState } from '../components/ErrorState';
import { 
  Clock, 
  Star, 
  Compass, 
  User, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  ExternalLink,
  BookOpen
} from 'lucide-react';

export const CatalogExplore: React.FC = () => {
  const [resources, setResources] = useState<Resource[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const pageSize = 9;

  // Filters
  const [category, setCategory] = useState<string>('');
  const [resourceType, setResourceType] = useState<string>('');
  const [difficulty, setDifficulty] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Available options for filters
  const categoriesList = [
    "Python", "Java", "JavaScript", "Machine Learning", "Deep Learning", 
    "Artificial Intelligence", "Data Science", "Computer Vision", "NLP", 
    "Cloud Computing", "DevOps", "Docker", "Automation", "Web Development", 
    "Frontend", "Backend", "Cyber Security", "Computer Science Fundamentals", 
    "Data Structures & Algorithms"
  ];
  
  const typesList = ["course", "tutorial", "documentation", "book", "article", "practice_platform"];
  const difficultiesList = ["beginner", "intermediate", "advanced"];

  useEffect(() => {
    fetchResources();
  }, [category, resourceType, difficulty, page]);

  const fetchResources = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.getResources({
        category: category || undefined,
        resource_type: resourceType || undefined,
        difficulty: difficulty || undefined,
        page,
        page_size: pageSize
      });
      setResources(res.resources);
      setTotal(res.total);
    } catch (err: any) {
      setError(err.message || 'Failed to retrieve catalog resources.');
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

  const totalPages = Math.ceil(total / pageSize);

  const handleResetFilters = () => {
    setCategory('');
    setResourceType('');
    setDifficulty('');
    setPage(1);
  };

  return (
    <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10 z-10">
      
      {/* Header */}
      <div className="flex flex-col gap-2.5 mb-10 text-center md:text-left border-b border-white/5 pb-6">
        <h2 className="text-3xl font-extrabold tracking-tight text-white flex items-center justify-center md:justify-start gap-2">
          <BookOpen className="h-7 w-7 text-blue-400" />
          Resource Catalog
        </h2>
        <p className="text-zinc-400 max-w-2xl text-sm leading-relaxed">
          Browse our collection of high-quality courses, books, tutorials, documentation, and practice platforms. Use filters to narrow down by language, type, or difficulty.
        </p>
      </div>

      {/* Explore Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Filter Sidebar */}
        <div className="lg:col-span-3 rounded-2xl border border-white/5 bg-[#121626]/20 p-5 backdrop-blur-md sticky top-24">
          <div className="flex items-center justify-between border-b border-white/5 pb-3.5 mb-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Filter className="h-4 w-4 text-blue-400" />
              Filter Catalog
            </h3>
            <button
              onClick={handleResetFilters}
              className="text-xs text-blue-400 hover:text-blue-300 font-semibold"
            >
              Reset
            </button>
          </div>

          <div className="flex flex-col gap-4">
            {/* Category Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Category</label>
              <select
                value={category}
                onChange={(e) => { setCategory(e.target.value); setPage(1); }}
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Categories</option>
                {categoriesList.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* Type Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Resource Type</label>
              <select
                value={resourceType}
                onChange={(e) => { setResourceType(e.target.value); setPage(1); }}
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Types</option>
                {typesList.map((t) => (
                  <option key={t} value={t}>{t.replace('_', ' ').toUpperCase()}</option>
                ))}
              </select>
            </div>

            {/* Difficulty Filter */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Difficulty</label>
              <select
                value={difficulty}
                onChange={(e) => { setDifficulty(e.target.value); setPage(1); }}
                className="w-full bg-zinc-900 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All Levels</option>
                {difficultiesList.map((diff) => (
                  <option key={diff} value={diff}>{diff.toUpperCase()}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Right Side: Grid & Pagination */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-64 rounded-2xl bg-white/5 animate-pulse border border-white/5" />
              ))}
            </div>
          ) : error ? (
            <ErrorState message={error} onRetry={fetchResources} />
          ) : resources.length === 0 ? (
            <div className="py-20 text-center rounded-2xl border border-white/5 bg-[#121626]/10">
              <Compass className="h-10 w-10 text-zinc-500 mx-auto mb-3" />
              <h4 className="text-sm font-bold text-zinc-400">No matches found</h4>
              <p className="mt-1 text-xs text-zinc-500">Try adjusting your filters on the left.</p>
            </div>
          ) : (
            <div className="flex flex-col gap-8">
              {/* Resources Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {resources.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-white/10 bg-[#121626]/30 hover:bg-[#121626]/50 hover:border-white/20 transition-all duration-300"
                  >
                    <div className="p-5 flex flex-col gap-3">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] uppercase font-bold text-zinc-500 tracking-wider">
                          {item.category}
                        </span>
                        <span className="inline-flex items-center rounded bg-white/5 px-2 py-0.5 text-[9px] font-bold text-zinc-400 uppercase">
                          {item.resource_type.replace('_', ' ')}
                        </span>
                      </div>
                      
                      <Link to={`/resource/${item.id}`} className="hover:underline">
                        <h4 className="text-sm font-bold text-white leading-snug line-clamp-1 hover:text-blue-400 transition-colors">
                          {item.title}
                        </h4>
                      </Link>
                      
                      {item.author && (
                        <span className="text-[10px] text-zinc-500 line-clamp-1 flex items-center gap-1">
                          <User className="h-3 w-3" /> {item.author}
                        </span>
                      )}
                      
                      <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                        {item.description}
                      </p>

                      <div className="flex items-center justify-between border-t border-white/5 pt-3 text-[10px] text-zinc-400 mt-1">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3 text-zinc-500" />
                          <span>{item.estimated_duration}</span>
                        </div>
                        {item.rating > 0 && (
                          <div className="flex items-center gap-0.5">
                            <Star className="h-3 w-3 fill-amber-500 text-amber-500" />
                            <span className="font-bold text-zinc-300">{item.rating.toFixed(1)}</span>
                          </div>
                        )}
                        <span className={`font-bold px-2 py-0.5 rounded border uppercase text-[8px] ${getDifficultyColor(item.difficulty)}`}>
                          {item.difficulty}
                        </span>
                      </div>
                    </div>

                    <div className="p-5 pt-0 flex gap-2">
                      <Link
                        to={`/resource/${item.id}`}
                        className="flex-1 text-center rounded-xl bg-white/5 border border-white/10 py-2.5 text-[10px] font-semibold text-white hover:bg-white/10 active:scale-95 transition-all"
                      >
                        Details
                      </Link>
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 py-2.5 text-[10px] font-bold text-white active:scale-95 transition-all"
                      >
                        Open <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4 border-t border-white/5 pt-6">
                  <button
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-30 hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <span className="text-xs text-zinc-400 font-semibold px-4">
                    Page {page} of {totalPages} ({total} total resources)
                  </span>
                  <button
                    onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                    disabled={page === totalPages}
                    className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-white disabled:opacity-30 hover:bg-white/10 active:scale-95 transition-all cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};
