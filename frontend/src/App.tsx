// recommind-ai/frontend/src/App.tsx


import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Navigation } from './components/Navigation';
import { LandingPage } from './pages/LandingPage';
import { InterestSelection } from './pages/InterestSelection';
import { RecommendationResults } from './pages/RecommendationResults';
import { ResourceDetails } from './pages/ResourceDetails';
import { CatalogExplore } from './pages/CatalogExplore';

function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0B0D19] text-zinc-100 flex flex-col antialiased selection:bg-blue-500/30 selection:text-white">
        
        {/* Sticky Header Nav */}
        <Navigation />

        {/* Dynamic Route Pages */}
        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/select-interests" element={<InterestSelection />} />
            <Route path="/recommendations" element={<RecommendationResults />} />
            <Route path="/resource/:id" element={<ResourceDetails />} />
            <Route path="/resources" element={<CatalogExplore />} />
            
            {/* Fallback to Landing page */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {/* Footer */}
        <footer className="w-full border-t border-white/5 bg-[#080911] py-8 text-center text-xs text-zinc-600">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              &copy; {new Date().getFullYear()} RecomMind AI. Created for DecodeLabs Project 3.
            </div>
            <div className="flex gap-4">
              <span className="text-zinc-500 hover:text-zinc-400 transition-colors">stateless vector similarity matching</span>
            </div>
          </div>
        </footer>

      </div>
    </BrowserRouter>
  );
}

export default App;
