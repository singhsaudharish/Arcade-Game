import React, { useState } from 'react';
import GameCard from './GameCard';
import { Gamepad2, RotateCcw } from 'lucide-react';
import { useGames } from '../../context/GameContext';

const GameGrid = ({ games, initialLimit = 8, showLoadMore = true }) => {
  const [displayCount, setDisplayCount] = useState(initialLimit);
  const { setSearchQuery, setSelectedCategory } = useGames();

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  if (!games || games.length === 0) {
    return (
      <div className="w-full py-16 text-center glass-cyber rounded-2xl border border-cyber-border px-4">
        <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-cyber-navy border border-cyber-border flex items-center justify-center text-neon-pink">
          <Gamepad2 className="w-8 h-8" />
        </div>
        <h3 className="font-orbitron font-bold text-xl text-white mb-2">
          NO MATCHING GAMES FOUND
        </h3>
        <p className="text-gray-400 text-sm max-w-md mx-auto mb-6">
          No games match your current filter or search criteria. Try clearing your filters or explore other categories.
        </p>
        <button
          onClick={handleResetFilters}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-cyber-navy border border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-cyber-dark font-orbitron text-xs font-bold tracking-wider transition"
        >
          <RotateCcw className="w-4 h-4" />
          <span>RESET ALL FILTERS</span>
        </button>
      </div>
    );
  }

  const visibleGames = games.slice(0, displayCount);
  const hasMore = showLoadMore && displayCount < games.length;

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {visibleGames.map((game, idx) => (
          <GameCard key={game.id} game={game} priority={idx < 4} />
        ))}
      </div>

      {hasMore && (
        <div className="mt-12 text-center">
          <button
            onClick={() => setDisplayCount(prev => prev + 4)}
            className="px-8 py-3 rounded-lg bg-cyber-navy border border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-cyber-dark font-orbitron text-xs font-bold tracking-widest transition shadow-neon-cyan/30"
          >
            LOAD MORE GAMES ({games.length - displayCount} REMAINING)
          </button>
        </div>
      )}
    </div>
  );
};

export default GameGrid;

