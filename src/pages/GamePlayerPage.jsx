import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useGames } from '../context/GameContext';
import { useAuth } from '../context/AuthContext';
import RelatedGames from '../components/game/RelatedGames';
import { 
  Maximize2, 
  Minimize2, 
  RotateCcw, 
  Heart, 
  Share2, 
  Star, 
  ArrowLeft, 
  Trophy, 
  Users, 
  Gamepad2, 
  Info,
  Calendar,
  Sparkles
} from 'lucide-react';

const GamePlayerPage = () => {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const { games, recordPlay, isFavorite, toggleFavorite, rateGame } = useGames();
  const { showToast, addXp } = useAuth();

  const game = games.find(g => g.id === gameId);
  const iframeRef = useRef(null);
  const containerRef = useRef(null);

  const [isLoading, setIsLoading] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [userRating, setUserRating] = useState(0);
  const [activeTab, setActiveTab] = useState('info'); // 'info' | 'controls' | 'leaderboard'

  // Read game's high score from localStorage
  const highScore = game?.highScoreKey
    ? parseInt(localStorage.getItem(game.highScoreKey) || '0', 10)
    : 0;

  // Record play on mount & award player XP
  useEffect(() => {
    if (game) {
      recordPlay(game.id);
      addXp(25); // Award 25 XP per game launch
      setIsLoading(true);
    }
  }, [gameId]);

  // Fullscreen change listener
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  if (!game) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h2 className="font-orbitron font-bold text-2xl text-white mb-4">
          GAME NOT FOUND
        </h2>
        <p className="text-gray-400 mb-6">
          The game with ID "{gameId}" could not be located in the platform registry.
        </p>
        <Link
          to="/games"
          className="px-6 py-3 rounded-lg bg-cyber-navy border border-neon-cyan text-neon-cyan font-orbitron text-xs font-bold"
        >
          BACK TO ALL GAMES
        </Link>
      </div>
    );
  }

  const handleToggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => {
        showToast('Fullscreen mode not permitted by browser.', 'error');
      });
    } else {
      document.exitFullscreen();
    }
  };

  const handleRestart = () => {
    if (iframeRef.current) {
      setIsLoading(true);
      iframeRef.current.src = game.gameUrl;
      showToast('Game Rebooted.', 'info');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    showToast('Game Link Copied to Clipboard!', 'success');
  };

  const handleRate = (stars) => {
    setUserRating(stars);
    rateGame(game.id, stars);
    showToast(`Rated ${stars} Stars! Thank you for reviewing.`, 'success');
  };

  const favorite = isFavorite(game.id);

  // Simulated Leaderboard Data Architecture
  const mockLeaderboard = [
    { rank: 1, name: 'CYBER_VIPER', score: 142800, badge: '👑' },
    { rank: 2, name: 'NEO_PHANTOM', score: 119500, badge: '🥈' },
    { rank: 3, name: 'GLITCH_GHOST', score: 98400, badge: '🥉' },
    { rank: 4, name: 'SYNTH_PULSE', score: 84300, badge: '⭐' },
    { rank: 5, name: 'YOU (PERSONAL BEST)', score: highScore, badge: '⚡', isPlayer: true }
  ].sort((a, b) => b.score - a.score);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-8">
      
      {/* Top Breadcrumb & Quick Navigation */}
      <div className="flex items-center justify-between">
        <Link
          to="/games"
          className="inline-flex items-center gap-2 text-xs font-orbitron font-bold text-gray-400 hover:text-neon-cyan transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>BACK TO GAME ARCHIVE</span>
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-xs text-gray-400 font-semibold">Category:</span>
          <span className="px-2.5 py-1 rounded text-xs font-orbitron font-bold bg-cyber-navy border border-cyber-border text-neon-cyan uppercase">
            {game.categoryName || game.category}
          </span>
        </div>
      </div>

      {/* Main Game Screen Container */}
      <div
        ref={containerRef}
        className={`relative rounded-2xl overflow-hidden glass-cyber-glow border border-cyber-border shadow-2xl flex flex-col ${
          isFullscreen ? 'w-screen h-screen rounded-none' : 'w-full aspect-[16/9] min-h-[480px] max-h-[80vh]'
        }`}
      >
        {/* Loading Screen Overlay */}
        {isLoading && (
          <div className="absolute inset-0 z-30 bg-cyber-darker flex flex-col items-center justify-center p-6 text-center">
            <div className="w-16 h-16 rounded-2xl bg-cyber-navy border border-neon-cyan flex items-center justify-center text-neon-cyan mb-4 animate-bounce">
              <Gamepad2 className="w-8 h-8" />
            </div>
            <h3 className="font-orbitron font-black text-xl text-white tracking-wider mb-2">
              INITIALIZING {game.title.toUpperCase()}
            </h3>
            <div className="w-48 h-1.5 bg-cyber-navy rounded-full overflow-hidden relative">
              <div className="w-full h-full bg-gradient-to-r from-neon-cyan via-neon-pink to-neon-purple animate-pulse" />
            </div>
            <span className="text-xs text-gray-400 font-orbitron mt-3">
              PREPARING WEBGL CORRIDOR...
            </span>
          </div>
        )}

        {/* Embedded Game Iframe */}
        <iframe
          ref={iframeRef}
          src={game.gameUrl}
          title={game.title}
          onLoad={() => setIsLoading(false)}
          allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture"
          className="w-full h-full border-none flex-1 bg-cyber-dark"
        />

        {/* Game Player Action Bar Toolbar */}
        <div className="p-3 bg-cyber-navy/95 border-t border-cyber-border flex items-center justify-between gap-3 text-xs z-20">
          <div className="flex items-center gap-3">
            <span className="font-orbitron font-bold text-white hidden sm:inline">
              {game.title}
            </span>
            {highScore > 0 && (
              <div className="flex items-center gap-1.5 text-neon-yellow font-orbitron font-bold">
                <Trophy className="w-3.5 h-3.5" />
                <span>PB: {highScore.toLocaleString()}</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            {/* Restart button */}
            <button
              onClick={handleRestart}
              className="p-2 rounded-lg bg-cyber-navy border border-cyber-border hover:border-neon-cyan text-gray-300 hover:text-white transition flex items-center gap-1.5"
              title="Reboot / Restart Game"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline font-orbitron text-[11px] font-bold">RESTART</span>
            </button>

            {/* Favorite button */}
            <button
              onClick={() => toggleFavorite(game.id)}
              className={`p-2 rounded-lg border transition ${
                favorite
                  ? 'bg-neon-pink/20 border-neon-pink text-neon-pink'
                  : 'bg-cyber-navy border-cyber-border text-gray-300 hover:text-neon-pink'
              }`}
              title="Add to Favorites"
            >
              <Heart className={`w-4 h-4 ${favorite ? 'fill-current' : ''}`} />
            </button>

            {/* Share button */}
            <button
              onClick={handleShare}
              className="p-2 rounded-lg bg-cyber-navy border border-cyber-border hover:border-neon-cyan text-gray-300 hover:text-white transition"
              title="Share Game"
            >
              <Share2 className="w-4 h-4" />
            </button>

            {/* Fullscreen button */}
            <button
              onClick={handleToggleFullscreen}
              className="p-2 rounded-lg bg-neon-cyan/20 border border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-cyber-dark transition flex items-center gap-1.5"
              title="Toggle Fullscreen"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              <span className="hidden sm:inline font-orbitron text-[11px] font-bold">
                {isFullscreen ? 'EXIT' : 'FULLSCREEN'}
              </span>
            </button>
          </div>
        </div>

      </div>

      {/* Game Details, Controls, Reviews, & High Scores */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Cols: Main Info & Tabs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Header Title & Rating summary */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-cyber-border">
            <div>
              <h1 className="font-orbitron font-black text-2xl sm:text-3xl text-white">
                {game.title}
              </h1>
              <p className="text-gray-400 text-xs sm:text-sm mt-1">
                Developed by <span className="text-neon-cyan font-semibold">{game.developer}</span> // Released on {game.releaseDate}
              </p>
            </div>

            {/* Star Rating Interactive */}
            <div className="flex flex-col sm:items-end">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => handleRate(star)}
                    className="p-1 hover:scale-125 transition"
                    title={`Rate ${star} Stars`}
                  >
                    <Star
                      className={`w-5 h-5 ${
                        (userRating || Math.round(game.rating)) >= star
                          ? 'text-neon-yellow fill-neon-yellow'
                          : 'text-gray-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <span className="text-[11px] text-gray-400 font-orbitron font-bold mt-1">
                {game.rating} / 5.0 ({game.ratingCount.toLocaleString()} reviews)
              </span>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex border-b border-cyber-border gap-4">
            <button
              onClick={() => setActiveTab('info')}
              className={`pb-3 font-orbitron text-xs sm:text-sm font-bold tracking-wider transition border-b-2 ${
                activeTab === 'info'
                  ? 'border-neon-cyan text-neon-cyan'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              ABOUT GAME
            </button>
            <button
              onClick={() => setActiveTab('controls')}
              className={`pb-3 font-orbitron text-xs sm:text-sm font-bold tracking-wider transition border-b-2 ${
                activeTab === 'controls'
                  ? 'border-neon-pink text-neon-pink'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              CONTROLS & SHORTCUTS
            </button>
            <button
              onClick={() => setActiveTab('leaderboard')}
              className={`pb-3 font-orbitron text-xs sm:text-sm font-bold tracking-wider transition border-b-2 ${
                activeTab === 'leaderboard'
                  ? 'border-neon-yellow text-neon-yellow'
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              LEADERBOARD
            </button>
          </div>

          {/* Tab 1: About Info */}
          {activeTab === 'info' && (
            <div className="space-y-4 text-sm text-gray-300 leading-relaxed">
              <p>{game.fullDescription || game.shortDescription}</p>

              {/* Tags */}
              <div className="pt-3">
                <span className="block text-xs font-orbitron font-bold text-gray-400 uppercase mb-2">
                  Tags & Genres:
                </span>
                <div className="flex flex-wrap gap-2">
                  {game.tags && game.tags.map(t => (
                    <span
                      key={t}
                      className="px-3 py-1 rounded-lg bg-cyber-navy border border-cyber-border text-neon-cyan text-xs font-semibold"
                    >
                      #{t}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Controls Table */}
          {activeTab === 'controls' && (
            <div className="space-y-4">
              <div className="glass-cyber rounded-xl border border-cyber-border overflow-hidden">
                <table className="w-full text-left text-xs">
                  <thead className="bg-cyber-navy border-b border-cyber-border text-neon-cyan font-orbitron uppercase">
                    <tr>
                      <th className="p-3.5">Key / Gesture</th>
                      <th className="p-3.5">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-cyber-border text-gray-300 font-medium">
                    {game.controls && game.controls.map((ctrl, i) => (
                      <tr key={i} className="hover:bg-white/5 transition">
                        <td className="p-3.5">
                          <span className="px-2.5 py-1 rounded bg-black/40 border border-cyber-border text-neon-pink font-orbitron font-bold text-[11px]">
                            {ctrl.key}
                          </span>
                        </td>
                        <td className="p-3.5 text-white">{ctrl.action}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab 3: Leaderboard */}
          {activeTab === 'leaderboard' && (
            <div className="space-y-4">
              <div className="glass-cyber rounded-xl border border-cyber-border overflow-hidden">
                <div className="p-3.5 bg-cyber-navy border-b border-cyber-border flex items-center justify-between text-xs font-orbitron text-neon-yellow">
                  <span>RANK & OPERATOR</span>
                  <span>RECORD SCORE</span>
                </div>
                <div className="divide-y divide-cyber-border">
                  {mockLeaderboard.map((entry, idx) => (
                    <div
                      key={idx}
                      className={`p-3.5 flex items-center justify-between text-xs transition ${
                        entry.isPlayer
                          ? 'bg-neon-cyan/10 border-l-2 border-neon-cyan text-neon-cyan font-bold'
                          : 'hover:bg-white/5 text-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-orbitron font-black text-sm w-6">
                          {entry.badge} #{entry.rank}
                        </span>
                        <span className="font-orbitron tracking-wider">
                          {entry.name}
                        </span>
                      </div>
                      <span className="font-orbitron font-black text-sm text-white">
                        {entry.score.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <span className="text-[11px] text-gray-400 block text-center">
                Leaderboards sync automatically with your local high score data.
              </span>
            </div>
          )}

        </div>

        {/* Right Col: Quick Stats & High Score Card */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl glass-cyber border border-cyber-border space-y-5">
            <h3 className="font-orbitron font-bold text-base text-white tracking-wider flex items-center gap-2">
              <Trophy className="w-4 h-4 text-neon-yellow" />
              <span>GAME TELEMETRY</span>
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between p-2.5 rounded-lg bg-cyber-navy border border-cyber-border">
                <span className="text-gray-400 font-semibold">Total Platform Plays:</span>
                <span className="font-orbitron font-bold text-white">{game.plays.toLocaleString()}</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-cyber-navy border border-cyber-border">
                <span className="text-gray-400 font-semibold">Your High Score:</span>
                <span className="font-orbitron font-bold text-neon-green">
                  {highScore > 0 ? highScore.toLocaleString() : 'No Score Yet'}
                </span>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-cyber-navy border border-cyber-border">
                <span className="text-gray-400 font-semibold">Compatibility:</span>
                <span className="font-orbitron font-bold text-neon-cyan">Desktop & Mobile</span>
              </div>
              <div className="flex justify-between p-2.5 rounded-lg bg-cyber-navy border border-cyber-border">
                <span className="text-gray-400 font-semibold">Engine / Tech:</span>
                <span className="font-orbitron font-bold text-neon-pink">HTML5 / WebGL</span>
              </div>
            </div>

            <button
              onClick={handleToggleFullscreen}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-pink text-white font-orbitron font-bold text-xs tracking-wider transition shadow-neon-cyan flex items-center justify-center gap-2"
            >
              <Maximize2 className="w-4 h-4" />
              <span>LAUNCH FULLSCREEN MODE</span>
            </button>
          </div>
        </div>

      </div>

      {/* Related Games Row */}
      <RelatedGames currentGameId={game.id} category={game.category} />

    </div>
  );
};

export default GamePlayerPage;

