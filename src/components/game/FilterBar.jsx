import React from 'react';
import { useGames } from '../../context/GameContext';
import { CATEGORIES } from '../../data/categories';
import { Search, X, SlidersHorizontal, ArrowUpDown } from 'lucide-react';

const FilterBar = ({ totalCount }) => {
  const {
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    sortBy,
    setSortBy
  } = useGames();

  const allCategories = [
    { id: 'all', name: 'All Games' },
    ...CATEGORIES
  ];

  return (
    <div className="space-y-4 mb-8">
      {/* Top Row: Search and Sort */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search input */}
        <div className="relative w-full md:w-80 lg:w-96">
          <input
            type="text"
            placeholder="Search by title, tag, or description..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-cyber-navy/80 border border-cyber-border rounded-xl pl-10 pr-9 py-2.5 text-sm text-white placeholder-gray-400 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition"
          />
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-3.5" />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-3 text-gray-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Sort Controls & Count */}
        <div className="w-full md:w-auto flex items-center justify-between md:justify-end gap-4">
          <span className="text-xs text-gray-400 font-semibold">
            Showing <strong className="text-neon-cyan font-orbitron">{totalCount}</strong> games
          </span>

          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-neon-pink" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-cyber-navy border border-cyber-border rounded-xl px-3 py-2 text-xs text-white font-orbitron font-semibold focus:outline-none focus:border-neon-cyan cursor-pointer"
            >
              <option value="popular">Most Popular</option>
              <option value="rating">Top Rated</option>
              <option value="newest">Newest Releases</option>
              <option value="az">A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Bottom Row: Category Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {allCategories.map((cat) => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs font-orbitron font-bold tracking-wider whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-gradient-to-r from-neon-cyan to-neon-pink text-white shadow-neon-cyan/40 scale-105'
                  : 'bg-cyber-navy/60 border border-cyber-border text-gray-300 hover:text-white hover:border-neon-cyan'
              }`}
            >
              {cat.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default FilterBar;

