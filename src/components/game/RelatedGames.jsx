import React from 'react';
import GameCard from './GameCard';
import { useGames } from '../../context/GameContext';
import { Sparkles } from 'lucide-react';

const RelatedGames = ({ currentGameId, category }) => {
  const { games } = useGames();

  // Find related games by category or other games
  const related = games
    .filter(g => g.id !== currentGameId)
    .sort((a, b) => {
      if (a.category === category && b.category !== category) return -1;
      if (b.category === category && a.category !== category) return 1;
      return (b.plays || 0) - (a.plays || 0);
    })
    .slice(0, 4);

  if (related.length === 0) return null;

  return (
    <div className="mt-16 pt-12 border-t border-cyber-border">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="w-5 h-5 text-neon-pink" />
        <h3 className="font-orbitron font-bold text-xl sm:text-2xl text-white tracking-wide">
          YOU MAY ALSO LIKE
        </h3>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {related.map(game => (
          <GameCard key={game.id} game={game} />
        ))}
      </div>
    </div>
  );
};

export default RelatedGames;

