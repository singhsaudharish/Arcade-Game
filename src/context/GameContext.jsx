
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo
} from "react";

import { INITIAL_GAMES } from "../data/games";

const GameContext = createContext();

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const STORAGE_KEYS = {
  games: "arcade_games",
  favorites: "arcade_favorites",
  recent: "arcade_recent"
};

// Read saved data safely
const readStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.error(`Storage read error (${key}):`, error);
    return fallback;
  }
};

// Merge built-in, cached and database games without duplicate IDs
const mergeGames = (...gameLists) => {
  const gamesMap = new Map();

  gameLists.flat().forEach((game) => {
    if (game?.id) {
      gamesMap.set(game.id, {
        ...gamesMap.get(game.id),
        ...game
      });
    }
  });

  return Array.from(gamesMap.values());
};

const saveStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Storage save error (${key}):`, error);
  }
};

// API helper
const apiRequest = async (endpoint, options = {}) => {
  const response = await fetch(`${API_URL}${endpoint}`, {
    credentials: "include",
    ...options,
    headers: {
      ...(options.body instanceof FormData
        ? {}
        : { "Content-Type": "application/json" }),
      ...options.headers
    }
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "API request failed.");
  }

  return data;
};

export const GameProvider = ({ children }) => {
  // Games
  const [games, setGames] = useState(() => {
    const cachedGames = readStorage(STORAGE_KEYS.games, []);

    return mergeGames(INITIAL_GAMES, cachedGames);
  });

  const [gamesLoaded, setGamesLoaded] = useState(false);

  // Favorites
  const [favorites, setFavorites] = useState(() =>
    readStorage(STORAGE_KEYS.favorites, ["neon-cyber-runner"])
  );

  // Recently played
  const [recentlyPlayed, setRecentlyPlayed] = useState(() =>
    readStorage(STORAGE_KEYS.recent, [
      {
        id: "neon-cyber-runner",
        playedAt: Date.now()
      }
    ])
  );

  // Search and filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortBy, setSortBy] = useState("popular");

  // Load games from MongoDB API
  useEffect(() => {
    let active = true;

    const loadGames = async () => {
      try {
        const data = await apiRequest("/games");

        if (!active || !Array.isArray(data.games)) return;

        setGames((previous) => {
          const merged = mergeGames(
            INITIAL_GAMES,
            previous,
            data.games
          );

          saveStorage(STORAGE_KEYS.games, merged);

          return merged;
        });
      } catch (error) {
        console.error("Unable to load games from backend:", error);
      } finally {
        if (active) {
          setGamesLoaded(true);
        }
      }
    };

    loadGames();

    return () => {
      active = false;
    };
  }, []);

  // Sync games to localStorage after initial loading
  useEffect(() => {
    if (gamesLoaded) {
      saveStorage(STORAGE_KEYS.games, games);
    }
  }, [games, gamesLoaded]);

  // Sync favorites
  useEffect(() => {
    saveStorage(STORAGE_KEYS.favorites, favorites);
  }, [favorites]);

  // Sync recently played
  useEffect(() => {
    saveStorage(STORAGE_KEYS.recent, recentlyPlayed);
  }, [recentlyPlayed]);

  // Refresh games from backend
  const refreshGames = async () => {
    const data = await apiRequest("/games");

    if (Array.isArray(data.games)) {
      setGames((previous) => {
        const merged = mergeGames(
          INITIAL_GAMES,
          previous,
          data.games
        );

        saveStorage(STORAGE_KEYS.games, merged);

        return merged;
      });
    }

    return data.games || [];
  };

  // Toggle favorite
  const toggleFavorite = (gameId) => {
    setFavorites((previous) =>
      previous.includes(gameId)
        ? previous.filter((id) => id !== gameId)
        : [...previous, gameId]
    );
  };

  const isFavorite = (gameId) => favorites.includes(gameId);

  // Record a play session
  const recordPlay = (gameId) => {
    setGames((previous) =>
      previous.map((game) =>
        game.id === gameId
          ? { ...game, plays: (game.plays || 0) + 1 }
          : game
      )
    );

    setRecentlyPlayed((previous) => {
      const filtered = previous.filter(
        (item) => item.id !== gameId
      );

      return [
        { id: gameId, playedAt: Date.now() },
        ...filtered
      ].slice(0, 10);
    });
  };

  // Rate a game (currently stored locally)
  const rateGame = (gameId, score) => {
    setGames((previous) =>
      previous.map((game) => {
        if (game.id !== gameId) return game;

        const count = game.ratingCount || 1;
        const currentRating = game.rating || 4.5;

        const newRating = Number(
          (
            (currentRating * count + score) /
            (count + 1)
          ).toFixed(1)
        );

        return {
          ...game,
          rating: newRating,
          ratingCount: count + 1
        };
      })
    );
  };

  // Add a game
  const addGame = async (newGame) => {
    const slug = newGame.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");

    let data;

    // ZIP upload
    if (newGame.gameFile instanceof File) {
      const formData = new FormData();

      Object.entries({
        ...newGame,
        tags: JSON.stringify(newGame.tags || []),
        controls: JSON.stringify(newGame.controls || [])
      }).forEach(([key, value]) => {
        if (key === "gameFile") return;
        if (value !== undefined && value !== null) {
          formData.append(key, value);
        }
      });

      formData.append("gameZip", newGame.gameFile);

      data = await apiRequest("/games/upload", {
        method: "POST",
        body: formData
      });
    }
    // Hosted HTTPS game
    else if (
      typeof newGame.gameUrl === "string" &&
      newGame.gameUrl.startsWith("https://")
    ) {
      const payload = {
        ...newGame,
        tags: newGame.tags || [],
        controls: newGame.controls || []
      };

      delete payload.gameFile;

      data = await apiRequest("/games", {
        method: "POST",
        body: JSON.stringify(payload)
      });
    }
    // Local game (frontend-only until migrated)
    else {
      const localGame = {
        ...newGame,
        id: newGame.id || slug,
        slug: newGame.slug || slug,
        plays: 0,
        rating: 5,
        ratingCount: 1,
        releaseDate: new Date().toISOString().split("T")[0],
        isNew: true,
        storageType: "local"
      };

      setGames((previous) => [
        localGame,
        ...previous.filter((game) => game.id !== localGame.id)
      ]);

      return localGame;
    }

    if (!data?.game) {
      throw new Error("The backend did not return the created game.");
    }

    setGames((previous) =>
      mergeGames(
        [data.game],
        previous.filter((game) => game.id !== data.game.id)
      )
    );

    return data.game;
  };

  // Update a game
  const updateGame = async (gameId, updatedFields) => {
    const existingGame = games.find(
      (game) => game.id === gameId
    );

    if (!existingGame) {
      throw new Error("Game not found.");
    }

    // Database-managed games
    if (existingGame._id) {
      const payload = {
        ...updatedFields,
        tags: updatedFields.tags || existingGame.tags || [],
        controls:
          updatedFields.controls || existingGame.controls || []
      };

      const data = await apiRequest(
        `/games/${encodeURIComponent(gameId)}`,
        {
          method: "PATCH",
          body: JSON.stringify(payload)
        }
      );

      setGames((previous) =>
        previous.map((game) =>
          game.id === gameId ? data.game : game
        )
      );

      return data.game;
    }

    // Built-in games remain local until database migration
    setGames((previous) =>
      previous.map((game) =>
        game.id === gameId
          ? { ...game, ...updatedFields }
          : game
      )
    );

    return {
      ...existingGame,
      ...updatedFields
    };
  };

  // Delete a game
  const deleteGame = async (gameId) => {
    const existingGame = games.find(
      (game) => game.id === gameId
    );

    if (!existingGame) return;

    // Delete database-managed games
    if (existingGame._id) {
      await apiRequest(
        `/games/${encodeURIComponent(gameId)}`,
        { method: "DELETE" }
      );
    }

    setGames((previous) =>
      previous.filter((game) => game.id !== gameId)
    );

    setFavorites((previous) =>
      previous.filter((id) => id !== gameId)
    );

    setRecentlyPlayed((previous) =>
      previous.filter((item) => item.id !== gameId)
    );
  };

  // Restore built-in games without deleting database games
  const resetGamesToDefault = () => {
    setGames((previous) => {
      const databaseGames = previous.filter(
        (game) => game._id
      );

      return mergeGames(INITIAL_GAMES, databaseGames);
    });
  };

  // Filter and sort
  const filteredGames = useMemo(() => {
    return games
      .filter((game) => {
        const query = searchQuery.toLowerCase();

        const matchesCategory =
          selectedCategory === "all" ||
          game.category === selectedCategory;

        const matchesSearch =
          !query ||
          (game.title || "").toLowerCase().includes(query) ||
          (game.shortDescription || "")
            .toLowerCase()
            .includes(query) ||
          (game.tags || []).some((tag) =>
            tag.toLowerCase().includes(query)
          );

        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === "popular") {
          return (b.plays || 0) - (a.plays || 0);
        }

        if (sortBy === "rating") {
          return (b.rating || 0) - (a.rating || 0);
        }

        if (sortBy === "newest") {
          return (
            new Date(b.releaseDate || 0) -
            new Date(a.releaseDate || 0)
          );
        }

        if (sortBy === "az") {
          return a.title.localeCompare(b.title);
        }

        return 0;
      });
  }, [games, searchQuery, selectedCategory, sortBy]);

  // Featured game
  const featuredGame = useMemo(
    () => games.find((game) => game.featured) || games[0],
    [games]
  );

  // Trending games
  const trendingGames = useMemo(
    () =>
      [...games]
        .sort((a, b) => (b.plays || 0) - (a.plays || 0))
        .slice(0, 6),
    [games]
  );

  // New games
  const newGames = useMemo(
    () =>
      [...games]
        .sort(
          (a, b) =>
            new Date(b.releaseDate || 0) -
            new Date(a.releaseDate || 0)
        )
        .slice(0, 6),
    [games]
  );

  return (
    <GameContext.Provider
      value={{
        games,
        gamesLoaded,
        refreshGames,
        filteredGames,
        featuredGame,
        trendingGames,
        newGames,
        favorites,
        recentlyPlayed,
        searchQuery,
        setSearchQuery,
        selectedCategory,
        setSelectedCategory,
        sortBy,
        setSortBy,
        toggleFavorite,
        isFavorite,
        recordPlay,
        rateGame,
        addGame,
        updateGame,
        deleteGame,
        resetGamesToDefault
      }}
    >
      {children}
    </GameContext.Provider>
  );
};

export const useGames = () => {
  const context = useContext(GameContext);

  if (!context) {
    throw new Error(
      "useGames must be used within a GameProvider"
    );
  }

  return context;
};
