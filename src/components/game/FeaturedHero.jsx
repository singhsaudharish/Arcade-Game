import React from 'react';
import { Link } from 'react-router-dom';
import { Play, Sparkles, Star, Users, Flame, Zap } from 'lucide-react';
import { SITE_CONFIG } from '../../config/site';

const FeaturedHero = ({ game }) => {
  if (!game) return null;

  return (
    <section className="relative w-full pt-6 pb-12 overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-neon-purple/20 blur-[130px] pointer-events-none rounded-full" />
      <div className="absolute top-1/3 left-1/4 w-[300px] h-[300px] bg-neon-cyan/20 blur-[100px] pointer-events-none rounded-full" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Top Tagline Badge */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyber-navy/80 border border-neon-cyan/40 shadow-neon-cyan/20 backdrop-blur-md">
            <Sparkles className="w-4 h-4 text-neon-cyan animate-pulse" />
            <span className="text-xs font-orbitron font-bold tracking-widest text-neon-cyan uppercase">
              NEXT-GEN BROWSER GAMING PLATFORM
            </span>
          </div>

          <h1 className="mt-4 font-orbitron font-black text-4xl sm:text-6xl lg:text-7xl tracking-wider text-white uppercase leading-tight">
            PLAY. <span className="text-cyber-gradient">COMPETE.</span> REPEAT.
          </h1>

          <p className="mt-3 text-gray-300 text-sm sm:text-base max-w-2xl mx-auto font-medium">
            Jump into high-speed cyberpunk 3D runners, retro arcade blasters, and neural matrix puzzles. Zero installation, zero lag, instant pure arcade thrills.
          </p>
        </div>

        {/* Featured Showcase Card */}
        <div className="mt-8 rounded-2xl glass-cyber-glow border border-cyber-border overflow-hidden relative shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0 items-center">
            
            {/* Left Col: Info */}
            <div className="lg:col-span-7 p-6 sm:p-10 z-10 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 rounded-md text-xs font-orbitron font-bold tracking-wider bg-neon-pink text-white shadow-neon-pink">
                    FEATURED GAME OF THE WEEK
                  </span>
                  <div className="flex items-center gap-1.5 text-xs text-neon-yellow font-bold font-orbitron">
                    <Star className="w-4 h-4 fill-neon-yellow" />
                    <span>{game.rating} / 5.0</span>
                  </div>
                </div>

                <h2 className="font-orbitron font-black text-2xl sm:text-4xl text-white tracking-wide mb-3">
                  {game.title}
                </h2>

                <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6 line-clamp-3">
                  {game.fullDescription || game.shortDescription}
                </p>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-8">
                  {game.tags && game.tags.map(tag => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-cyber-navy border border-cyber-border text-neon-cyan"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-wrap items-center gap-4">
                <Link
                  to={`/game/${game.id}`}
                  className="px-8 py-4 rounded-xl bg-gradient-to-r from-neon-pink to-neon-cyan hover:from-neon-cyan hover:to-neon-pink text-white font-orbitron font-extrabold text-sm tracking-wider flex items-center gap-3 shadow-neon-pink hover:shadow-neon-cyan transition-all duration-300 group"
                >
                  <Play className="w-5 h-5 fill-white group-hover:scale-110 transition" />
                  <span>PLAY NOW — FREE</span>
                </Link>

                <Link
                  to="/games"
                  className="px-6 py-4 rounded-xl bg-cyber-navy/80 hover:bg-cyber-navy border border-cyber-border hover:border-neon-cyan text-white font-orbitron font-bold text-xs tracking-wider transition"
                >
                  EXPLORE ALL GAMES
                </Link>
              </div>
            </div>

            {/* Right Col: Banner Media Preview */}
            <div className="lg:col-span-5 relative aspect-[16/10] lg:aspect-auto lg:h-full min-h-[260px] overflow-hidden">
              <img
                src={game.banner || game.thumbnail}
                alt={game.title}
                className="w-full h-full object-cover object-center transform scale-105 hover:scale-110 transition duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-cyber-dark via-transparent to-transparent" />
              
              <Link
                to={`/game/${game.id}`}
                className="absolute inset-0 flex items-center justify-center group"
                aria-label={`Play ${game.title}`}
              >
                <div className="w-16 h-16 rounded-full bg-neon-pink/80 backdrop-blur-md border border-white flex items-center justify-center text-white shadow-neon-pink group-hover:scale-125 transition-transform duration-300">
                  <Play className="w-7 h-7 fill-white translate-x-0.5" />
                </div>
              </Link>
            </div>

          </div>
        </div>

        {/* Micro Stats Bar */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl glass-cyber border border-cyber-border text-center">
            <span className="block font-orbitron font-black text-2xl text-neon-cyan">100%</span>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Instant Play</span>
          </div>
          <div className="p-4 rounded-xl glass-cyber border border-cyber-border text-center">
            <span className="block font-orbitron font-black text-2xl text-neon-pink">0 MB</span>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">No Downloads</span>
          </div>
          <div className="p-4 rounded-xl glass-cyber border border-cyber-border text-center">
            <span className="block font-orbitron font-black text-2xl text-neon-yellow">60 FPS</span>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">WebGL Engine</span>
          </div>
          <div className="p-4 rounded-xl glass-cyber border border-cyber-border text-center">
            <span className="block font-orbitron font-black text-2xl text-neon-green">ACTIVE</span>
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Online High Scores</span>
          </div>
        </div>

      </div>
    </section>
  );
};

export default FeaturedHero;

