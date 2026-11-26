
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { useGames } from "../context/GameContext";
import GameGrid from "../components/game/GameGrid";
import { Link } from "react-router-dom";

import {
  Trophy,
  Heart,
  Clock,
  Edit3,
  Play,
  Loader2,
  Save,
  X,
  ShieldCheck,
  Gamepad2,
  Zap
} from "lucide-react";

const ProfilePage = () => {
  const { player, updateProfile, authLoading, isAuthenticated } = useAuth();

  const { games, favorites, recentlyPlayed } = useGames();

  // Profile editing states
  const [isEditing, setIsEditing] = useState(false);
  const [newTag, setNewTag] = useState(
    player.username || player.gamerTag || ""
  );
  const [selectedAvatar, setSelectedAvatar] = useState(
    player.avatar || "⚡"
  );
  const [isSaving, setIsSaving] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Available avatars
  const avatars = ["⚡", "🎮", "👾", "🤖", "🚀", "💎", "🔥", "👑"];

  // Synchronize profile form when player data changes
  useEffect(() => {
    setNewTag(player.username || player.gamerTag || "");
    setSelectedAvatar(player.avatar || "⚡");
  }, [player.username, player.gamerTag, player.avatar]);

  // Favorite games
  const favoriteGames = games.filter((game) =>
    favorites.includes(game.id)
  );

  // Recently played games
  const recentGamesList = recentlyPlayed
    .map((item) => ({
      game: games.find((game) => game.id === item.id),
      playedAt: item.playedAt
    }))
    .filter((item) => item.game);

  // Cancel profile editing
  const handleCancelEdit = () => {
    setNewTag(player.username || player.gamerTag || "");
    setSelectedAvatar(player.avatar || "⚡");
    setProfileError("");
    setIsEditing(false);
  };

  // Save profile to backend / MongoDB
  const handleSaveProfile = async (e) => {
    e.preventDefault();

    const username = newTag.trim();

    if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) {
      setProfileError(
        "Username must be 3–20 characters using only letters, numbers and underscores."
      );
      return;
    }

    if (!isAuthenticated) {
      setProfileError("Please log in to update your profile.");
      return;
    }

    setIsSaving(true);
    setProfileError("");

    try {
      const result = await updateProfile({
        username,
        avatar: selectedAvatar
      });

      if (result?.success) {
        setIsEditing(false);
        setProfileError("");
      } else {
        setProfileError(
          result?.message || "Unable to save profile."
        );
      }
    } catch (error) {
      setProfileError(
        error.message || "Something went wrong while saving your profile."
      );
    } finally {
      setIsSaving(false);
    }
  };

  // XP calculation: 1000 XP per level
  const currentXp = Number(player.xp) || 0;
  const nextLevelXp = 1000;
  const xpIntoLevel = currentXp % nextLevelXp;

  const xpProgress = Math.min(
    100,
    Math.round((xpIntoLevel / nextLevelXp) * 100)
  );

  // Loading state
  if (authLoading) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center">
        <Loader2 className="w-9 h-9 text-neon-cyan animate-spin" />
      </div>
    );
  }

  return (
    <main className="relative min-h-screen w-full overflow-hidden">

      {/* Background Effects */}
      <div className="absolute top-20 left-0 w-72 h-72 bg-neon-purple/10 blur-[110px] rounded-full pointer-events-none" />

      <div className="absolute bottom-20 right-0 w-72 h-72 bg-neon-cyan/10 blur-[110px] rounded-full pointer-events-none" />

      {/* Main Container */}
      <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">

        {/* ================= PROFILE HEADER ================= */}

        <section className="p-5 sm:p-8 rounded-2xl glass-cyber-glow border border-cyber-border relative overflow-hidden">

          <div className="absolute top-0 right-0 w-80 h-80 bg-neon-purple/20 blur-[90px] pointer-events-none rounded-full" />

          <div className="relative z-10">

            {/* Player Information */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">

              <div className="flex items-center gap-4 sm:gap-5 min-w-0">

                {/* Avatar */}
                <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 rounded-2xl bg-cyber-navy border-2 border-neon-cyan flex items-center justify-center text-4xl shadow-neon-cyan/40">
                  {player.avatar || "⚡"}
                </div>

                {/* Player Details */}
                <div className="min-w-0">

                  <div className="flex flex-wrap items-center gap-2">

                    <h1 className="font-orbitron font-black text-xl sm:text-3xl text-white break-all">
                      {player.gamerTag || player.username || "PLAYER"}
                    </h1>

                    <span className="px-2.5 py-1 rounded text-[10px] font-orbitron font-bold bg-neon-green/20 text-neon-green border border-neon-green/40">
                      {player.title || "PLAYER"}
                    </span>

                  </div>

                  <p className="text-gray-400 text-xs mt-2 break-all">
                    Player ID: #{player.id || "GUEST"}
                  </p>

                  <p className="text-gray-500 text-xs mt-1">
                    Member since:{" "}
                    {player.joinedDate || "New Challenger"}
                  </p>

                </div>
              </div>

              {/* Edit Profile Button */}
              {isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    if (isEditing) {
                      handleCancelEdit();
                    } else {
                      setProfileError("");
                      setIsEditing(true);
                    }
                  }}
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-cyber-navy border border-cyber-border hover:border-neon-cyan text-xs font-orbitron font-bold text-gray-200 hover:text-white transition flex items-center justify-center gap-2"
                >
                  {isEditing ? (
                    <X className="w-4 h-4 text-neon-pink" />
                  ) : (
                    <Edit3 className="w-4 h-4 text-neon-cyan" />
                  )}

                  <span>
                    {isEditing ? "CANCEL EDIT" : "EDIT PROFILE"}
                  </span>
                </button>
              )}

            </div>

            {/* ================= EDIT PROFILE FORM ================= */}

            {isEditing && (
              <form
                onSubmit={handleSaveProfile}
                className="mt-7 pt-6 border-t border-cyber-border space-y-5"
              >

                <h3 className="font-orbitron text-sm font-bold text-neon-cyan">
                  EDIT PLAYER PROFILE
                </h3>

                {/* Username */}
                <div>

                  <label className="block text-xs font-orbitron font-bold text-gray-300 uppercase mb-2">
                    Gamer Tag / Username
                  </label>

                  <input
                    type="text"
                    required
                    minLength={3}
                    maxLength={20}
                    pattern="[a-zA-Z0-9_]+"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    placeholder="Enter your username"
                    className="w-full sm:max-w-md bg-cyber-navy border border-cyber-border rounded-lg px-4 py-3 text-sm text-white focus:outline-none focus:border-neon-cyan transition"
                  />

                  <p className="text-[10px] text-gray-500 mt-2">
                    3–20 characters. Letters, numbers and underscores only.
                  </p>

                </div>

                {/* Avatar Selection */}
                <div>

                  <label className="block text-xs font-orbitron font-bold text-gray-300 uppercase mb-3">
                    Choose Your Avatar
                  </label>

                  <div className="flex flex-wrap gap-3">

                    {avatars.map((avatar) => (
                      <button
                        type="button"
                        key={avatar}
                        onClick={() => setSelectedAvatar(avatar)}
                        aria-label={`Select avatar ${avatar}`}
                        aria-pressed={selectedAvatar === avatar}
                        className={`w-12 h-12 rounded-xl text-2xl flex items-center justify-center transition ${
                          selectedAvatar === avatar
                            ? "bg-neon-cyan/30 border-2 border-neon-cyan shadow-neon-cyan"
                            : "bg-cyber-navy border border-cyber-border hover:border-gray-400"
                        }`}
                      >
                        {avatar}
                      </button>
                    ))}

                  </div>
                </div>

                {/* Error */}
                {profileError && (
                  <div
                    role="alert"
                    className="p-3 rounded-lg bg-neon-pink/10 border border-neon-pink/40 text-neon-pink text-xs"
                  >
                    {profileError}
                  </div>
                )}

                {/* Form Buttons */}
                <div className="flex flex-wrap gap-3">

                  <button
                    type="submit"
                    disabled={isSaving}
                    className="px-6 py-3 rounded-lg bg-neon-cyan text-cyber-dark font-orbitron font-bold text-xs tracking-wider hover:bg-neon-purple transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        SAVING...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        SAVE CHANGES
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    disabled={isSaving}
                    className="px-6 py-3 rounded-lg bg-cyber-navy border border-cyber-border text-gray-300 hover:text-white text-xs font-orbitron font-bold transition"
                  >
                    CANCEL
                  </button>

                </div>

              </form>
            )}

            {/* ================= XP PROGRESS ================= */}

            <div className="mt-8 pt-6 border-t border-cyber-border grid grid-cols-1 md:grid-cols-3 gap-6 items-center">

              {/* XP Bar */}
              <div className="md:col-span-2">

                <div className="flex flex-wrap justify-between gap-2 text-xs font-orbitron font-bold mb-3">

                  <span className="text-neon-cyan">
                    LEVEL {player.level || 1}
                  </span>

                  <span className="text-gray-400">
                    {xpIntoLevel} / {nextLevelXp} XP ({xpProgress}%)
                  </span>

                </div>

                <div className="w-full h-3 bg-cyber-navy rounded-full overflow-hidden border border-cyber-border">

                  <div
                    className="h-full bg-gradient-to-r from-neon-cyan via-neon-purple to-neon-pink transition-all duration-500"
                    style={{ width: `${xpProgress}%` }}
                  />

                </div>

                <p className="text-[10px] text-gray-500 mt-2">
                  {nextLevelXp - xpIntoLevel} XP remaining for the next level
                </p>

              </div>

              {/* Player Statistics */}
              <div className="flex justify-start md:justify-end gap-3 text-center">

                <div className="flex-1 md:flex-none px-4 py-3 rounded-xl bg-cyber-navy border border-cyber-border">

                  <Heart className="w-4 h-4 mx-auto mb-1 text-neon-pink" />

                  <span className="block font-orbitron font-black text-xl text-neon-pink">
                    {favorites.length}
                  </span>

                  <span className="text-[10px] text-gray-400 uppercase font-semibold">
                    Favorites
                  </span>

                </div>

                <div className="flex-1 md:flex-none px-4 py-3 rounded-xl bg-cyber-navy border border-cyber-border">

                  <Gamepad2 className="w-4 h-4 mx-auto mb-1 text-neon-yellow" />

                  <span className="block font-orbitron font-black text-xl text-neon-yellow">
                    {recentlyPlayed.length}
                  </span>

                  <span className="text-[10px] text-gray-400 uppercase font-semibold">
                    Played
                  </span>

                </div>

              </div>

            </div>

          </div>
        </section>

        {/* ================= ACHIEVEMENTS ================= */}

        <section>

          <div className="flex items-center gap-2 mb-5">
            <Trophy className="w-5 h-5 text-neon-yellow" />

            <h2 className="font-orbitron font-bold text-lg sm:text-xl text-white">
              PLAYER ACHIEVEMENTS
            </h2>
          </div>

          {(player.achievements || []).length > 0 ? (

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

              {player.achievements.map((achievement, index) => (
                <div
                  key={achievement.id || index}
                  className={`p-4 rounded-xl border flex items-center gap-3 transition ${
                    achievement.unlocked
                      ? "glass-cyber border-neon-cyan/40 text-white"
                      : "bg-cyber-darker/60 border-cyber-border opacity-50 text-gray-500"
                  }`}
                >

                  <span className="text-3xl">
                    {achievement.icon || "🏆"}
                  </span>

                  <div className="min-w-0">

                    <h4 className="font-orbitron font-bold text-xs text-white">
                      {achievement.title}
                    </h4>

                    <p className="text-[11px] text-gray-400 mt-1">
                      {achievement.desc}
                    </p>

                    <span className="text-[10px] font-orbitron font-bold text-neon-green uppercase mt-2 block">
                      {achievement.unlocked ? "✓ UNLOCKED" : "LOCKED"}
                    </span>

                  </div>

                </div>
              ))}

            </div>

          ) : (

            <div className="p-8 text-center glass-cyber rounded-xl border border-cyber-border">

              <Trophy className="w-10 h-10 mx-auto text-gray-500 mb-3" />

              <p className="text-gray-400 text-sm">
                Your achievements will appear here as you play games.
              </p>

            </div>

          )}

        </section>

        {/* ================= FAVORITE GAMES ================= */}

        <section>

          <div className="flex items-center gap-2 mb-6">

            <Heart className="w-5 h-5 text-neon-pink fill-neon-pink" />

            <h2 className="font-orbitron font-bold text-lg sm:text-xl text-white">
              FAVORITE GAMES ({favoriteGames.length})
            </h2>

          </div>

          {favoriteGames.length > 0 ? (

            <GameGrid
              games={favoriteGames}
              initialLimit={8}
              showLoadMore={false}
            />

          ) : (

            <div className="p-8 sm:p-10 text-center glass-cyber rounded-xl border border-cyber-border">

              <Heart className="w-10 h-10 mx-auto text-neon-pink/50 mb-4" />

              <p className="text-gray-400 text-sm mb-5">
                You haven't saved any favorite games yet.
              </p>

              <Link
                to="/games"
                className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-cyber-navy border border-neon-cyan text-neon-cyan font-orbitron text-xs font-bold hover:bg-neon-cyan hover:text-cyber-dark transition"
              >
                BROWSE GAMES
              </Link>

            </div>

          )}

        </section>

        {/* ================= RECENTLY PLAYED ================= */}

        <section>

          <div className="flex items-center gap-2 mb-6">

            <Clock className="w-5 h-5 text-neon-cyan" />

            <h2 className="font-orbitron font-bold text-lg sm:text-xl text-white">
              RECENTLY PLAYED SESSIONS
            </h2>

          </div>

          {recentGamesList.length > 0 ? (

            <div className="space-y-3">

              {recentGamesList.map(({ game, playedAt }, index) => (

                <div
                  key={`${game.id}-${index}`}
                  className="p-3 sm:p-4 rounded-xl glass-cyber border border-cyber-border flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-neon-cyan transition"
                >

                  <div className="flex items-center gap-3 min-w-0">

                    <img
                      src={game.thumbnail}
                      alt={game.title}
                      className="w-14 h-14 shrink-0 rounded-lg object-cover bg-cyber-navy"
                    />

                    <div className="min-w-0">

                      <h4 className="font-orbitron font-bold text-sm text-white truncate">
                        {game.title}
                      </h4>

                      <span className="text-xs text-gray-400 block mt-1">
                        {game.categoryName || game.category}
                        {" // "}
                        Played{" "}
                        {playedAt
                          ? new Date(playedAt).toLocaleDateString()
                          : "Recently"}
                      </span>

                    </div>

                  </div>

                  <Link
                    to={`/game/${game.id}`}
                    className="w-full sm:w-auto justify-center px-4 py-2.5 rounded-lg bg-cyber-navy border border-neon-cyan text-neon-cyan hover:bg-neon-cyan hover:text-cyber-dark font-orbitron text-xs font-bold transition flex items-center gap-2"
                  >
                    <Play className="w-4 h-4 fill-current" />
                    RELAUNCH
                  </Link>

                </div>

              ))}

            </div>

          ) : (

            <div className="p-8 text-center glass-cyber rounded-xl border border-cyber-border">

              <Clock className="w-10 h-10 mx-auto text-neon-cyan/50 mb-4" />

              <p className="text-gray-400 text-sm mb-5">
                You haven't played any games yet. Start playing to build your history!
              </p>

              <Link
                to="/games"
                className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-cyber-navy border border-neon-cyan text-neon-cyan font-orbitron text-xs font-bold hover:bg-neon-cyan hover:text-cyber-dark transition"
              >
                EXPLORE GAMES
              </Link>

            </div>

          )}

        </section>

      </div>
    </main>
  );
};

export default ProfilePage;
