import React from 'react';
import GameGrid from '../components/game/GameGrid';
import { useGames } from '../context/GameContext';
import { Flame } from 'lucide-react';

const PopularGamesPage = () => {
  const { games } = useGames();
  const popularGames = [...games].sort((a, b) => (b.plays || 0) - (a.plays || 0));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-2xl bg-neon-pink/10 border border-neon-pink/30 text-neon-pink">
          <Flame className="w-8 h-8" />
        </div>
        <div>
          <h1 className="font-orbitron font-black text-3xl sm:text-4xl text-white tracking-wide">
            POPULAR & TRENDING
          </h1>
          <p className="text-gray-400 text-sm font-medium">
            The community's top high-score battles and most engaged arcade challenges
          </p>
        </div>
      </div>

      <GameGrid games={popularGames} initialLimit={8} showLoadMore={true} />
    </div>
  );
};

export default PopularGamesPage;

