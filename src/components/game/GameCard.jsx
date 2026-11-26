import React from 'react';
import { Link } from 'react-router-dom';
import { useGames } from '../../context/GameContext';
import { Star, Play, Heart, Users, Flame, Sparkles } from 'lucide-react';

const GameCard = ({ game, priority = false }) => {
  const { toggleFavorite, isFavorite } = useGames();
  const favorite = isFavorite(game.id);

  const formatPlays = (num) => {
    if (!num) return '0';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return num;
  };

  return (
    <div className="group relative rounded-xl glass-cyber border border-cyber-border hover:border-neon-cyan transition-all duration-300 flex flex-col overflow-hidden hover:-translate-y-1.5 hover:shadow-neon-cyan/20">
      
      {/* Thumbnail Container */}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-cyber-navy">
        <img
          src={game.thumbnail}
          alt={game.title}
          loading={priority ? 'eager' : 'lazy'}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Ambient Dark Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-cyber-dark via-transparent to-black/30" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {game.featured && (
            <span className="px-2 py-0.5 rounded text-[10px] font-orbitron font-extrabold tracking-wider bg-neon-pink text-white shadow-neon-pink">
              FEATURED
            </span>
          )}
          {game.isNew && (
            <span className="px-2 py-0.5 rounded text-[10px] font-orbitron font-extrabold tracking-wider bg-neon-green text-cyber-dark font-black">
              NEW
            </span>
          )}
          {game.isPopular && !game.featured && (
            <span className="px-2 py-0.5 rounded text-[10px] font-orbitron font-extrabold tracking-wider bg-neon-yellow text-cyber-dark font-black">
              HOT
            </span>
          )}
        </div>

        {/* Favorite Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleFavorite(game.id);
          }}
          className={`absolute top-3 right-3 p-2 rounded-lg backdrop-blur-md transition-all duration-200 ${
            favorite
              ? 'bg-neon-pink text-white shadow-neon-pink'
              : 'bg-black/50 text-gray-300 hover:text-neon-pink hover:bg-black/80'
          }`}
          title={favorite ? 'Remove from Favorites' : 'Add to Favorites'}
        >
          <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
        </button>

        {/* Quick Play Hover Button Overlay */}
        <Link
          to={`/game/${game.id}`}
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-cyber-dark/60 backdrop-blur-[2px]"
        >
          <div className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-neon-cyan to-neon-pink text-white font-orbitron font-bold text-xs tracking-wider flex items-center gap-2 shadow-neon-cyan transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            <Play className="w-4 h-4 fill-white" />
            <span>PLAY NOW</span>
          </div>
        </Link>
      </div>

      {/* Card Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Category Tag & Rating */}
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-orbitron font-semibold text-neon-cyan tracking-wider uppercase text-[11px]">
              {game.categoryName || game.category}
            </span>
            <div className="flex items-center gap-1 text-neon-yellow font-bold font-orbitron text-xs">
              <Star className="w-3.5 h-3.5 fill-neon-yellow" />
              <span>{game.rating}</span>
            </div>
          </div>

          {/* Title */}
          <Link to={`/game/${game.id}`}>
            <h3 className="font-orbitron font-bold text-base sm:text-lg text-white group-hover:text-neon-cyan transition line-clamp-1 mb-1.5">
              {game.title}
            </h3>
          </Link>

          {/* Short Description */}
          <p className="text-gray-400 text-xs line-clamp-2 leading-relaxed mb-4">
            {game.shortDescription}
          </p>
        </div>

        {/* Card Footer: Plays Count & Action */}
        <div className="pt-3 border-t border-cyber-border/70 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-gray-500" />
            <span>{formatPlays(game.plays)} plays</span>
          </div>
          <Link
            to={`/game/${game.id}`}
            className="text-xs font-orbitron font-bold text-neon-pink hover:text-neon-cyan transition flex items-center gap-1"
          >
            <span>LAUNCH</span>
            <span>→</span>
          </Link>
        </div>

      </div>

    </div>
  );
};

export default GameCard;

