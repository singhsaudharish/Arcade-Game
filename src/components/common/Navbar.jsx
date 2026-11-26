
import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { SITE_CONFIG } from "../../config/site";
import { useGames } from "../../context/GameContext";
import { useAuth } from "../../context/AuthContext";

import {
  Gamepad2,
  Heart,
  Search,
  ShieldCheck,
  LogOut,
  UserCircle
} from "lucide-react";

const Navbar = () => {
  const { favorites, searchQuery, setSearchQuery } = useGames();

  const {
    isAdmin,
    player,
    isAuthenticated,
    logout
  } = useAuth();

  const navigate = useNavigate();
  const navLinks = SITE_CONFIG.navLinks;

  const handleSearchSubmit = (e) => {
    e.preventDefault();

    if (searchQuery.trim()) {
      navigate("/games");
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  const navLinkClass = ({ isActive }) =>
    `whitespace-nowrap px-3 py-2 rounded-lg text-xs font-semibold tracking-wide transition-all ${
      isActive
        ? "text-neon-cyan bg-neon-cyan/10 border border-neon-cyan/30"
        : "text-gray-300 hover:text-white hover:bg-white/5"
    }`;

  return (
    <header className="sticky top-0 z-40 w-full glass-cyber border-b border-cyber-border">

      {/* ROW 1 - BRAND AND USER ACTIONS */}
      <div className="w-full max-w-[1600px] mx-auto px-4 lg:px-6 min-h-[76px] flex flex-wrap items-center justify-between gap-4">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">

          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan via-neon-purple to-neon-pink p-[1.5px] shadow-neon-cyan/50">
            <div className="w-full h-full bg-cyber-navy rounded-[10px] flex items-center justify-center">
              <Gamepad2 className="w-6 h-6 text-neon-cyan group-hover:text-neon-pink transition" />
            </div>
          </div>

          <div className="flex flex-col">
            <span className="font-orbitron font-black text-lg tracking-wider text-white flex items-center gap-1">
              ARCADE ZONE
              <span className="w-2 h-2 rounded-full bg-neon-green animate-pulse" />
            </span>

            <span className="text-[9px] tracking-widest text-neon-cyan font-bold uppercase font-orbitron">
              PLAY. COMPETE. REPEAT.
            </span>
          </div>
        </Link>

        {/* Search and User Actions */}
        <div className="flex flex-wrap items-center gap-2">

          {/* Search */}
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              placeholder="Search games..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-36 sm:w-48 bg-cyber-navy/80 border border-cyber-border rounded-lg pl-9 pr-3 py-2 text-xs text-white placeholder-gray-400 focus:outline-none focus:border-neon-cyan focus:ring-1 focus:ring-neon-cyan transition"
            />

            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5 pointer-events-none" />
          </form>

          {/* Favorites */}
          <Link
            to="/profile"
            className="relative p-2 rounded-lg bg-cyber-navy border border-cyber-border hover:border-neon-pink text-gray-300 hover:text-neon-pink transition"
            title="Favorites"
          >
            <Heart className="w-5 h-5" />

            {favorites.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-neon-pink text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center">
                {favorites.length}
              </span>
            )}
          </Link>

          {/* Profile */}
          {isAuthenticated && (
            <Link
              to="/profile"
              className="flex items-center gap-2 px-2.5 py-2 rounded-lg bg-cyber-navy border border-cyber-border hover:border-neon-cyan transition"
            >
              <span>{player.avatar}</span>

              <div className="hidden sm:flex flex-col text-left">
                <span className="text-[11px] font-bold text-white font-orbitron leading-tight max-w-28 truncate">
                  {player.gamerTag}
                </span>

                <span className="text-[10px] text-neon-green font-semibold">
                  LVL {player.level}
                </span>
              </div>
            </Link>
          )}

          {/* Authentication */}
          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link
                  to="/admin"
                  title="Admin Dashboard"
                  className="p-2 rounded-lg border border-neon-purple text-neon-purple bg-neon-purple/20"
                >
                  <ShieldCheck className="w-5 h-5" />
                </Link>
              )}

              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-cyber-navy border border-cyber-border text-gray-300 hover:text-neon-pink hover:border-neon-pink text-xs font-orbitron font-bold transition"
              >
                <LogOut size={15} />
                LOGOUT
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="px-3 py-2 rounded-lg border border-neon-cyan text-neon-cyan hover:bg-neon-cyan/10 text-xs font-orbitron font-bold"
              >
                LOGIN
              </Link>

              <Link
                to="/signup"
                className="px-3 py-2 rounded-lg bg-neon-cyan text-cyber-dark hover:bg-neon-purple text-xs font-orbitron font-bold"
              >
                SIGN UP
              </Link>
            </>
          )}
        </div>
      </div>

      {/* ROW 2 - ALL NAVIGATION LINKS */}
      <div className="w-full border-t border-cyber-border/70">
        <nav className="max-w-[1600px] mx-auto px-4 lg:px-6 py-3 flex flex-wrap items-center justify-center gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.path}
              to={link.path}
              className={navLinkClass}
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </div>

    </header>
  );
};

export default Navbar;
