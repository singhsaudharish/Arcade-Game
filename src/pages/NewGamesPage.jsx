import React from 'react';
import GameGrid from '../components/game/GameGrid';
import { useGames } from '../context/GameContext';
import { Sparkles } from 'lucide-react';

const NewGamesPage = () => {
  const { games } = useGames();
  const newReleases = [...games].sort(
    (a, b) => new Date(b.releaseDate || 0) - new Date(a.releaseDate || 0)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-2xl bg-neon-green/10 border border-neon-green/30 text-neon-green">
          <Sparkles className="w-8 h-8" />
        </div>
        <div>
          <h1 className="font-orbitron font-black text-3xl sm:text-4xl text-white tracking-wide">
            NEW RELEASES
          </h1>
          <p className="text-gray-400 text-sm font-medium">
            The latest games created and deployed to the Arcade Zone platform
          </p>
        </div>
      </div>

      <GameGrid games={newReleases} initialLimit={8} showLoadMore={true} />
    </div>
  );
};

export default NewGamesPage;

