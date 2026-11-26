
import React, { useState } from "react";
import { useGames } from "../context/GameContext";
import { useAuth } from "../context/AuthContext";
import GameFormModal from "../components/admin/GameFormModal";

import {
  ShieldCheck,
  Plus,
  Trash2,
  Edit3,
  RotateCcw,
  LogOut,
  Star,
  Users,
  ExternalLink,
  Loader2
} from "lucide-react";

import { Link } from "react-router-dom";

const AdminDashboardPage = () => {
  const {
    games,
    addGame,
    updateGame,
    deleteGame,
    resetGamesToDefault
  } = useGames();

  const { logoutAdmin, showToast } = useAuth();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState(null);
  const [adminSearch, setAdminSearch] = useState("");
  const [deletingGameId, setDeletingGameId] = useState(null);
  const [updatingFeaturedId, setUpdatingFeaturedId] = useState(null);

  // Platform metrics
  const totalPlays = games.reduce(
    (total, game) => total + (game.plays || 0),
    0
  );

  const avgRating = (
    games.reduce(
      (total, game) => total + (game.rating || 0),
      0
    ) / (games.length || 1)
  ).toFixed(1);

  // Open add modal
  const handleOpenAddModal = () => {
    setEditingGame(null);
    setIsModalOpen(true);
  };

  // Open edit modal
  const handleOpenEditModal = (game) => {
    setEditingGame(game);
    setIsModalOpen(true);
  };

  // Add or update game
  const handleSaveGame = async (gameData) => {
    try {
      if (editingGame) {
        await updateGame(editingGame.id, gameData);

        showToast(
          `Game "${gameData.title}" updated successfully!`,
          "success"
        );
      } else {
        await addGame(gameData);

        showToast(
          `Game "${gameData.title}" added successfully!`,
          "success"
        );
      }

      setIsModalOpen(false);
      setEditingGame(null);
    } catch (error) {
      console.error("Game save error:", error);

      showToast(
        error.message || "Unable to save game.",
        "error"
      );

      // Re-throw so the modal can display the error too.
      throw error;
    }
  };

  // Delete game
  const handleDeleteGame = async (gameId, gameTitle) => {
    const confirmed = window.confirm(
      `Are you sure you want to remove "${gameTitle}" from the arcade?`
    );

    if (!confirmed) return;

    try {
      setDeletingGameId(gameId);

      await deleteGame(gameId);

      showToast(
        `Game "${gameTitle}" deleted successfully.`,
        "success"
      );
    } catch (error) {
      console.error("Game deletion error:", error);

      showToast(
        error.message || "Unable to delete this game.",
        "error"
      );
    } finally {
      setDeletingGameId(null);
    }
  };

  // Restore built-in catalog entries safely
  const handleResetCatalog = () => {
    const confirmed = window.confirm(
      "Restore the original built-in games? Custom database games will be preserved."
    );

    if (!confirmed) return;

    resetGamesToDefault();

    showToast(
      "Original built-in games restored. Custom games were preserved.",
      "info"
    );
  };

  // Toggle featured status
  const handleToggleFeatured = async (game) => {
    try {
      setUpdatingFeaturedId(game.id);

      await updateGame(game.id, {
        featured: !game.featured
      });

      showToast(
        `Featured status updated for "${game.title}".`,
        "success"
      );
    } catch (error) {
      console.error("Featured update error:", error);

      showToast(
        error.message || "Unable to update featured status.",
        "error"
      );
    } finally {
      setUpdatingFeaturedId(null);
    }
  };

  // Search games
  const filteredGames = games.filter((game) => {
    const query = adminSearch.toLowerCase();

    return (
      (game.title || "").toLowerCase().includes(query) ||
      (game.category || "").toLowerCase().includes(query) ||
      (game.id || "").toLowerCase().includes(query)
    );
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">

      {/* Admin Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-cyber-border">

        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-neon-purple/20 border border-neon-purple text-neon-purple shadow-neon-purple/30">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div>
            <h1 className="font-orbitron font-black text-2xl sm:text-3xl text-white tracking-wide">
              ADMIN CONTROL TERMINAL
            </h1>

            <p className="text-gray-400 text-xs sm:text-sm">
              Manage game registry, upload new titles, toggle highlights and view telemetry
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleOpenAddModal}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-neon-purple to-neon-pink hover:from-neon-pink hover:to-neon-cyan text-white font-orbitron font-bold text-xs tracking-wider transition flex items-center gap-2 shadow-neon-purple"
          >
            <Plus className="w-4 h-4" />
            <span>ADD NEW GAME</span>
          </button>

          <button
            onClick={logoutAdmin}
            className="p-2.5 rounded-xl bg-cyber-navy border border-cyber-border hover:border-red-500 text-gray-400 hover:text-red-400 transition"
            title="Exit Admin Session"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

        <div className="p-5 rounded-xl glass-cyber border border-cyber-border">
          <span className="block text-xs font-orbitron font-bold text-gray-400 uppercase">
            Registered Games
          </span>

          <span className="font-orbitron font-black text-3xl text-white mt-1 block">
            {games.length}
          </span>

          <span className="text-[11px] text-neon-green mt-1 block">
            ● Catalog Entries
          </span>
        </div>

        <div className="p-5 rounded-xl glass-cyber border border-cyber-border">
          <span className="block text-xs font-orbitron font-bold text-gray-400 uppercase">
            Total Plays Recorded
          </span>

          <span className="font-orbitron font-black text-3xl text-neon-cyan mt-1 block">
            {totalPlays.toLocaleString()}
          </span>

          <span className="text-[11px] text-gray-400 mt-1 block">
            Across all games
          </span>
        </div>

        <div className="p-5 rounded-xl glass-cyber border border-cyber-border">
          <span className="block text-xs font-orbitron font-bold text-gray-400 uppercase">
            Average Platform Rating
          </span>

          <span className="font-orbitron font-black text-3xl text-neon-yellow mt-1 block">
            {avgRating} ★
          </span>

          <span className="text-[11px] text-gray-400 mt-1 block">
            Community reviews
          </span>
        </div>

        <div className="p-5 rounded-xl glass-cyber border border-cyber-border">
          <span className="block text-xs font-orbitron font-bold text-gray-400 uppercase">
            System Architecture
          </span>

          <span className="font-orbitron font-black text-xl text-neon-pink mt-1 block">
            MODULAR V2.0
          </span>

          <span className="text-[11px] text-gray-400 mt-1 block">
            Node.js / MongoDB
          </span>
        </div>
      </div>

      {/* Game Registry */}
      <div className="space-y-4">

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">

          <h2 className="font-orbitron font-bold text-xl text-white">
            REGISTERED GAME TITLES ({filteredGames.length})
          </h2>

          <div className="flex items-center gap-3 w-full sm:w-auto">

            <input
              type="text"
              placeholder="Search in admin..."
              value={adminSearch}
              onChange={(e) => setAdminSearch(e.target.value)}
              className="bg-cyber-navy border border-cyber-border rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-neon-cyan w-full sm:w-60"
            />

            <button
              onClick={handleResetCatalog}
              className="p-2 rounded-lg bg-cyber-navy border border-cyber-border text-gray-400 hover:text-white"
              title="Restore Original Built-in Games"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Registry Table */}
        <div className="glass-cyber rounded-2xl border border-cyber-border overflow-x-auto shadow-2xl">

          <table className="w-full text-left text-xs">

            <thead className="bg-cyber-navy border-b border-cyber-border text-neon-cyan font-orbitron uppercase">
              <tr>
                <th className="p-4">Game</th>
                <th className="p-4">Category</th>
                <th className="p-4">Telemetry</th>
                <th className="p-4">Badges</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-cyber-border text-gray-300">

              {filteredGames.length === 0 && (
                <tr>
                  <td
                    colSpan="5"
                    className="p-8 text-center text-gray-400"
                  >
                    No games found.
                  </td>
                </tr>
              )}

              {filteredGames.map((game) => (
                <tr
                  key={game.id}
                  className="hover:bg-white/5 transition"
                >

                  {/* Game */}
                  <td className="p-4">
                    <div className="flex items-center gap-3">

                      <img
                        src={game.thumbnail}
                        alt={game.title}
                        className="w-12 h-12 rounded-lg object-cover bg-cyber-navy border border-cyber-border"
                      />

                      <div>
                        <span className="font-orbitron font-bold text-sm text-white block">
                          {game.title}
                        </span>

                        <span className="text-[11px] text-gray-400 font-mono">
                          ID: {game.id}
                        </span>

                        <span className="text-[10px] text-neon-cyan block mt-1 uppercase">
                          {game.storageType || "Built-in"}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Category */}
                  <td className="p-4">
                    <span className="px-2.5 py-1 rounded bg-cyber-navy border border-cyber-border text-neon-cyan font-orbitron font-bold text-[10px] uppercase">
                      {game.categoryName || game.category || "Arcade"}
                    </span>
                  </td>

                  {/* Telemetry */}
                  <td className="p-4">
                    <div className="space-y-0.5">

                      <div className="flex items-center gap-1.5 text-white font-semibold">
                        <Users className="w-3.5 h-3.5 text-gray-400" />

                        <span>
                          {(game.plays || 0).toLocaleString()} plays
                        </span>
                      </div>

                      <div className="flex items-center gap-1 text-neon-yellow">
                        <Star className="w-3.5 h-3.5 fill-neon-yellow" />

                        <span>
                          {(game.rating || 0).toFixed(1)}
                          {" "}({game.ratingCount || 0})
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Badges */}
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">

                      <button
                        onClick={() => handleToggleFeatured(game)}
                        disabled={updatingFeaturedId === game.id}
                        className={`px-2 py-0.5 rounded text-[10px] font-orbitron font-bold transition disabled:opacity-50 ${
                          game.featured
                            ? "bg-neon-pink text-white shadow-neon-pink"
                            : "bg-cyber-navy border border-cyber-border text-gray-500 hover:text-white"
                        }`}
                        title="Toggle Featured"
                      >
                        {updatingFeaturedId === game.id ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          game.featured ? "★ FEATURED" : "+ FEATURE"
                        )}
                      </button>

                      {game.isNew && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-orbitron font-bold bg-neon-green text-cyber-dark">
                          NEW
                        </span>
                      )}

                      {game.isPopular && (
                        <span className="px-2 py-0.5 rounded text-[10px] font-orbitron font-bold bg-neon-yellow text-cyber-dark">
                          HOT
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="p-4 text-right">
                    <div className="flex items-center justify-end gap-2">

                      <Link
                        to={`/game/${game.id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="p-2 rounded-lg bg-cyber-navy border border-cyber-border hover:border-neon-cyan text-gray-300 hover:text-neon-cyan transition"
                        title="Open Game in New Tab"
                      >
                        <ExternalLink className="w-4 h-4" />
                      </Link>

                      <button
                        onClick={() => handleOpenEditModal(game)}
                        className="p-2 rounded-lg bg-cyber-navy border border-cyber-border hover:border-neon-cyan text-gray-300 hover:text-white transition"
                        title="Edit Game"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() =>
                          handleDeleteGame(game.id, game.title)
                        }
                        disabled={deletingGameId === game.id}
                        className="p-2 rounded-lg bg-cyber-navy border border-cyber-border hover:border-red-500 text-gray-400 hover:text-red-400 transition disabled:opacity-50"
                        title="Delete Game"
                      >
                        {deletingGameId === game.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}

            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      <GameFormModal
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingGame(null);
        }}
        onSave={handleSaveGame}
        initialData={editingGame}
      />

    </div>
  );
};

export default AdminDashboardPage;
