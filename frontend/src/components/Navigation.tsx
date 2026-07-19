// recommind-ai/frontend/src/components/Navigation.tsx

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, BookOpen, Layers } from 'lucide-react';

export const Navigation: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#0B0D19]/70 backdrop-blur-xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="flex h-9 w-9 items-center justify-between rounded-xl bg-gradient-to-tr from-blue-600 to-violet-600 p-2 shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
                <Compass className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white bg-gradient-to-r from-white via-white to-white/70 bg-clip-text">
                RecomMind<span className="text-blue-500 font-extrabold">.AI</span>
              </span>
            </Link>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-1">
              <Link
                to="/select-interests"
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive('/select-interests')
                    ? 'text-white bg-white/5'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <Layers className="h-4 w-4" />
                Find Recommendations
              </Link>
              <Link
                to="/resources"
                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                  isActive('/resources')
                    ? 'text-white bg-white/5'
                    : 'text-zinc-400 hover:text-white hover:bg-white/5'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                Explore Catalog
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/select-interests"
              className="inline-flex items-center justify-center rounded-xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/25 hover:from-blue-500 hover:to-violet-500 hover:shadow-blue-500/35 active:scale-95 transition-all duration-200"
            >
              Get Started
            </Link>
          </div>
        </div>
      </div>
    </nav>
  );
};
