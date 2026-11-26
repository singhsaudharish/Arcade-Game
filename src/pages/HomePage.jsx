import React from 'react';
import { Link } from 'react-router-dom';
import FeaturedHero from '../components/game/FeaturedHero';
import GameGrid from '../components/game/GameGrid';
import { useGames } from '../context/GameContext';
import { CATEGORIES } from '../data/categories';
import { 
  Flame, 
  Sparkles, 
  Zap, 
  Gamepad2, 
  Trophy, 
  ShieldCheck, 
  ArrowRight,
  Cpu,
  Rocket
} from 'lucide-react';

const HomePage = () => {
  const { featuredGame, trendingGames, newGames, setSelectedCategory } = useGames();

  const iconMap = {
    Zap: <Zap className="w-6 h-6 text-neon-cyan" />,
    Gamepad2: <Gamepad2 className="w-6 h-6 text-neon-pink" />,
    Flame: <Flame className="w-6 h-6 text-amber-400" />,
    Rocket: <Rocket className="w-6 h-6 text-blue-400" />,
    Cpu: <Cpu className="w-6 h-6 text-neon-green" />,
    Sparkles: <Sparkles className="w-6 h-6 text-neon-yellow" />
  };

  return (
    <div className="space-y-16 sm:space-y-24">
      {/* 1. Hero Section */}
      <FeaturedHero game={featuredGame} />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-20">

        {/* 2. Trending Games Row */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-neon-pink/10 border border-neon-pink/30 text-neon-pink">
                <Flame className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-orbitron font-black text-2xl sm:text-3xl text-white tracking-wide">
                  TRENDING NOW
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 font-medium">
                  The most played arcade games across the platform
                </p>
              </div>
            </div>

            <Link
              to="/popular"
              className="text-xs sm:text-sm font-orbitron font-bold text-neon-cyan hover:text-neon-pink transition flex items-center gap-1 group"
            >
              <span>VIEW ALL</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </Link>
          </div>

          <GameGrid games={trendingGames} initialLimit={4} showLoadMore={false} />
        </section>

        {/* 3. Category Browser Grid */}
        <section>
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-orbitron font-bold tracking-widest text-neon-cyan uppercase">
              SECTOR CHANNELS
            </span>
            <h2 className="font-orbitron font-black text-2xl sm:text-4xl text-white tracking-wide mt-1">
              EXPLORE BY CATEGORY
            </h2>
            <p className="text-gray-400 text-sm mt-2">
              Filter through our diverse archives of high-octane cyberpunk runners, retro blasters, and brain-bending puzzles.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to="/games"
                onClick={() => setSelectedCategory(cat.id)}
                className="group p-5 rounded-2xl glass-cyber border border-cyber-border hover:border-neon-cyan hover:shadow-neon-cyan/20 transition-all duration-300 text-center flex flex-col items-center justify-center hover:-translate-y-1"
              >
                <div className="w-12 h-12 rounded-xl bg-cyber-navy border border-cyber-border group-hover:border-neon-cyan flex items-center justify-center mb-3 group-hover:scale-110 transition duration-300">
                  {iconMap[cat.icon] || <Gamepad2 className="w-6 h-6 text-neon-cyan" />}
                </div>
                <h3 className="font-orbitron font-bold text-xs sm:text-sm text-white group-hover:text-neon-cyan transition line-clamp-1">
                  {cat.name}
                </h3>
                <span className="text-[10px] text-gray-400 font-semibold mt-1 uppercase tracking-wider">
                  {cat.badge}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* 4. Recently Added Games Row */}
        <section>
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-neon-green/10 border border-neon-green/30 text-neon-green">
                <Sparkles className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-orbitron font-black text-2xl sm:text-3xl text-white tracking-wide">
                  NEW RELEASES
                </h2>
                <p className="text-xs sm:text-sm text-gray-400 font-medium">
                  Fresh games just deployed to the arcade matrix
                </p>
              </div>
            </div>

            <Link
              to="/new"
              className="text-xs sm:text-sm font-orbitron font-bold text-neon-green hover:text-neon-cyan transition flex items-center gap-1 group"
            >
              <span>DISCOVER ALL</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition" />
            </Link>
          </div>

          <GameGrid games={newGames} initialLimit={4} showLoadMore={false} />
        </section>

        {/* 5. Platform Feature Pillars */}
        <section className="py-12 border-y border-cyber-border/80">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-2xl glass-cyber border border-cyber-border text-center">
              <div className="w-12 h-12 mx-auto rounded-xl bg-neon-cyan/10 border border-neon-cyan/40 flex items-center justify-center text-neon-cyan mb-4">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="font-orbitron font-bold text-lg text-white mb-2">
                Instant Zero-Install Play
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Click and launch into full 3D gameplay immediately. No app stores, no massive downloads, no storage bloat.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-cyber border border-cyber-border text-center">
              <div className="w-12 h-12 mx-auto rounded-xl bg-neon-pink/10 border border-neon-pink/40 flex items-center justify-center text-neon-pink mb-4">
                <Trophy className="w-6 h-6" />
              </div>
              <h3 className="font-orbitron font-bold text-lg text-white mb-2">
                Leaderboards & Achievements
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Compete against your personal bests and climb global ranks with persistent local and cloud score synchronization.
              </p>
            </div>

            <div className="p-6 rounded-2xl glass-cyber border border-cyber-border text-center">
              <div className="w-12 h-12 mx-auto rounded-xl bg-neon-purple/10 border border-neon-purple/40 flex items-center justify-center text-neon-purple mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-orbitron font-bold text-lg text-white mb-2">
                Expandable Game Registry
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Modular architecture enables adding unlimited HTML5, Three.js, Canvas, and WebGL games with zero platform redesigns.
              </p>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
};

export default HomePage;
