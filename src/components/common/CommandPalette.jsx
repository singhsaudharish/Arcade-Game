import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGames } from '../../context/GameContext';
import { Search, Gamepad2, Play, Flame, Layers, ShieldCheck, X } from 'lucide-react';

const CommandPalette = ({ isOpen, onClose }) => {
  const { games, setSelectedCategory } = useGames();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredGames = games.filter(g =>
    g.title.toLowerCase().includes(query.toLowerCase()) ||
    g.category.toLowerCase().includes(query.toLowerCase()) ||
    (g.tags && g.tags.some(t => t.toLowerCase().includes(query.toLowerCase())))
  );

  const quickActions = [
    { label: 'Browse All Games', path: '/games', icon: <Gamepad2 className="w-4 h-4 text-neon-cyan" /> },
    { label: 'View Categories', path: '/categories', icon: <Layers className="w-4 h-4 text-neon-purple" /> },
    { label: 'Popular & Trending', path: '/popular', icon: <Flame className="w-4 h-4 text-neon-pink" /> },
    { label: 'Admin Terminal', path: '/admin', icon: <ShieldCheck className="w-4 h-4 text-neon-green" /> },
  ].filter(a => a.label.toLowerCase().includes(query.toLowerCase()));

  const totalItems = filteredGames.length + quickActions.length;

  const handleSelect = (item) => {
    onClose();
    if (item.gameUrl) {
      navigate(`/game/${item.id}`);
    } else if (item.path) {
      navigate(item.path);
    }
  };

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex(prev => (prev + 1) % Math.max(1, totalItems));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex(prev => (prev - 1 + totalItems) % Math.max(1, totalItems));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (selectedIndex < filteredGames.length) {
          handleSelect(filteredGames[selectedIndex]);
        } else {
          const actionIdx = selectedIndex - filteredGames.length;
          if (quickActions[actionIdx]) handleSelect(quickActions[actionIdx]);
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredGames, quickActions, totalItems]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="fixed inset-0" onClick={onClose} />

      <div className="relative w-full max-w-xl glass-cyber-glow rounded-2xl border border-neon-cyan/50 shadow-2xl overflow-hidden z-10 animate-scale-up">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-cyber-border flex items-center gap-3">
          <Search className="w-5 h-5 text-neon-cyan" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            placeholder="Type a game title, category, or command..."
            className="w-full bg-transparent text-white font-rajdhani text-base focus:outline-none placeholder-gray-500"
          />
          <button
            onClick={onClose}
            className="p-1 rounded text-gray-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="max-h-80 overflow-y-auto p-2 divide-y divide-cyber-border/40">
          
          {/* Games Matching */}
          {filteredGames.length > 0 && (
            <div className="pb-2">
              <span className="block px-3 py-1.5 text-[10px] font-orbitron font-bold tracking-widest text-neon-cyan uppercase">
                Games ({filteredGames.length})
              </span>
              {filteredGames.map((game, idx) => {
                const isSelected = selectedIndex === idx;
                return (
                  <div
                    key={game.id}
                    onClick={() => handleSelect(game)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`px-3 py-2.5 rounded-xl flex items-center justify-between cursor-pointer transition ${
                      isSelected
                        ? 'bg-neon-cyan/20 border border-neon-cyan text-white shadow-neon-cyan/30'
                        : 'text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={game.thumbnail}
                        alt={game.title}
                        className="w-8 h-8 rounded-lg object-cover bg-cyber-navy"
                      />
                      <div>
                        <span className="font-orbitron font-bold text-sm block">
                          {game.title}
                        </span>
                        <span className="text-xs text-gray-400">
                          {game.categoryName || game.category}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs font-orbitron text-neon-pink">
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>LAUNCH</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Quick Platform Actions */}
          {quickActions.length > 0 && (
            <div className="pt-2">
              <span className="block px-3 py-1.5 text-[10px] font-orbitron font-bold tracking-widest text-neon-purple uppercase">
                Quick Navigation
              </span>
              {quickActions.map((action, idx) => {
                const actionIndex = filteredGames.length + idx;
                const isSelected = selectedIndex === actionIndex;
                return (
                  <div
                    key={action.path}
                    onClick={() => handleSelect(action)}
                    onMouseEnter={() => setSelectedIndex(actionIndex)}
                    className={`px-3 py-2 rounded-xl flex items-center justify-between cursor-pointer transition ${
                      isSelected
                        ? 'bg-neon-purple/20 border border-neon-purple text-white shadow-neon-purple/30'
                        : 'text-gray-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 text-xs font-orbitron font-bold">
                      {action.icon}
                      <span>{action.label}</span>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono">Jump →</span>
                  </div>
                );
              })}
            </div>
          )}

          {totalItems === 0 && (
            <div className="py-8 text-center text-xs text-gray-400 font-orbitron">
              NO GAMES OR COMMANDS FOUND FOR "{query.toUpperCase()}"
            </div>
          )}

        </div>

        {/* Footer shortcuts helper */}
        <div className="p-3 bg-cyber-navy/90 border-t border-cyber-border flex items-center justify-between text-[11px] text-gray-400 font-mono">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select / Launch</span>
            <span>Esc Close</span>
          </div>
          <span className="text-neon-cyan font-orbitron font-bold">ARCADE MATRIX SEARCH</span>
        </div>

      </div>
    </div>
  );
};

export default CommandPalette;

