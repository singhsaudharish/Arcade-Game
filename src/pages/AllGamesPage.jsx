import React from 'react';
import FilterBar from '../components/game/FilterBar';
import GameGrid from '../components/game/GameGrid';
import { useGames } from '../context/GameContext';
import { Gamepad2 } from 'lucide-react';

const AllGamesPage = () => {
  const { filteredGames } = useGames();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Page Title */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-2xl bg-neon-cyan/10 border border-neon-cyan/30 text-neon-cyan">
          <Gamepad2 className="w-8 h-8" />
        </div>
        <div>
          <h1 className="font-orbitron font-black text-3xl sm:text-4xl text-white tracking-wide">
            GAME ARCHIVE
          </h1>
          <p className="text-gray-400 text-sm font-medium">
            Browse our complete library of high-speed arcade, retro, and cyberpunk titles
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <FilterBar totalCount={filteredGames.length} />

      {/* Grid */}
      <GameGrid games={filteredGames} initialLimit={8} showLoadMore={true} />
    </div>
  );
};

export default AllGamesPage;

