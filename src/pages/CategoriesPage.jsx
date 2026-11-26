import React from 'react';
import { CATEGORIES } from '../data/categories';
import { useGames } from '../context/GameContext';
import GameGrid from '../components/game/GameGrid';
import { Zap, Gamepad2, Flame, Rocket, Cpu, Sparkles, Layers } from 'lucide-react';

const CategoriesPage = () => {
  const { games, selectedCategory, setSelectedCategory } = useGames();

  const iconMap = {
    Zap: <Zap className="w-8 h-8 text-neon-cyan" />,
    Gamepad2: <Gamepad2 className="w-8 h-8 text-neon-pink" />,
    Flame: <Flame className="w-8 h-8 text-amber-400" />,
    Rocket: <Rocket className="w-8 h-8 text-blue-400" />,
    Cpu: <Cpu className="w-8 h-8 text-neon-green" />,
    Sparkles: <Sparkles className="w-8 h-8 text-neon-yellow" />
  };

  const currentCategoryGames = selectedCategory === 'all'
    ? games
    : games.filter(g => g.category === selectedCategory);

  const activeCategoryObj = CATEGORIES.find(c => c.id === selectedCategory);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      {/* Title */}
      <div className="flex items-center gap-3">
        <div className="p-3 rounded-2xl bg-neon-purple/10 border border-neon-purple/30 text-neon-purple">
          <Layers className="w-8 h-8" />
        </div>
        <div>
          <h1 className="font-orbitron font-black text-3xl sm:text-4xl text-white tracking-wide">
            GAME CATEGORIES
          </h1>
          <p className="text-gray-400 text-sm font-medium">
            Discover games by genre, theme, and gameplay mechanics
          </p>
        </div>
      </div>

      {/* Category Cards Showcase */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {CATEGORIES.map(cat => {
          const isSelected = selectedCategory === cat.id;
          const count = games.filter(g => g.category === cat.id).length;

          return (
            <div
              key={cat.id}
              onClick={() => setSelectedCategory(isSelected ? 'all' : cat.id)}
              className={`p-6 rounded-2xl cursor-pointer transition-all duration-300 border ${
                isSelected
                  ? 'glass-cyber-glow border-neon-cyan shadow-neon-cyan/30 scale-[1.02]'
                  : 'glass-cyber border-cyber-border hover:border-gray-500 hover:-translate-y-1'
              }`}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-xl bg-cyber-navy border border-cyber-border flex items-center justify-center">
                  {iconMap[cat.icon] || <Gamepad2 className="w-7 h-7" />}
                </div>
                <span className="px-2.5 py-1 rounded text-xs font-orbitron font-bold bg-cyber-navy border border-cyber-border text-neon-cyan">
                  {count} {count === 1 ? 'Game' : 'Games'}
                </span>
              </div>

              <h3 className="font-orbitron font-bold text-lg text-white mb-2">
                {cat.name}
              </h3>
              <p className="text-gray-400 text-xs leading-relaxed mb-4">
                {cat.description}
              </p>

              <div className="text-xs font-orbitron font-bold tracking-wider text-neon-pink">
                {isSelected ? '✓ ACTIVE FILTER (CLICK TO CLEAR)' : 'VIEW GENRE →'}
              </div>
            </div>
          );
        })}
      </div>

      {/* Filtered Games Section */}
      <div className="pt-8 border-t border-cyber-border">
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-orbitron font-bold text-xl sm:text-2xl text-white">
            {activeCategoryObj ? `${activeCategoryObj.name.toUpperCase()} GAMES` : 'ALL ARCADE GAMES'}
            <span className="text-neon-cyan text-sm ml-3">({currentCategoryGames.length})</span>
          </h2>

          {selectedCategory !== 'all' && (
            <button
              onClick={() => setSelectedCategory('all')}
              className="text-xs font-orbitron font-bold text-gray-400 hover:text-white"
            >
              SHOW ALL CATEGORIES
            </button>
          )}
        </div>

        <GameGrid games={currentCategoryGames} initialLimit={8} showLoadMore={true} />
      </div>
    </div>
  );
};

export default CategoriesPage;

