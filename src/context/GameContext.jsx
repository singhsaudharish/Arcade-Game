
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo
} from "react";

import { INITIAL_GAMES } from "../data/games";
import JSZip from "jszip";
import { upload } from "@vercel/blob/client";

const GameContext = createContext();

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/$/, "");

const STORAGE_KEYS = {
  games: "arcade_games",
  favorites: "arcade_favorites",
  recent: "arcade_recent"
};

const MAX_ZIP_SIZE = 50 * 1024 * 1024;
const MAX_EXTRACTED_SIZE = 200 * 1024 * 1024;
const MAX_FILE_SIZE = 25 * 1024 * 1024;
const MAX_FILES = 300;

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

// Create a safe game slug
const createSlug = (value) =>
  String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "new-game";

// Generate a unique upload folder
const createUploadId = () => {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

// Determine the MIME type of a game asset
const getContentType = (filename) => {
  const extension = filename.split(".").pop()?.toLowerCase();

  const types = {
    html: "text/html",
    htm: "text/html",
    css: "text/css",
    js: "text/javascript",
    mjs: "text/javascript",
    cjs: "text/javascript",
    json: "application/json",
    map: "application/json",
    txt: "text/plain",
    xml: "application/xml",
    svg: "image/svg+xml",
    png: "image/png",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    gif: "image/gif",
    webp: "image/webp",
    ico: "image/x-icon",
    mp3: "audio/mpeg",
    ogg: "audio/ogg",
    wav: "audio/wav",
    mp4: "video/mp4",
    webm: "video/webm",
    woff: "font/woff",
    woff2: "font/woff2",
    ttf: "font/ttf",
    otf: "font/otf",
    glb: "model/gltf-binary",
    gltf: "model/gltf+json",
    wasm: "application/wasm",
    pdf: "application/pdf"
  };

  return types[extension] || "application/octet-stream";
};

// Validate ZIP entry paths
const validateZipPath = (originalPath) => {
  const filePath = String(originalPath || "").replace(/\\/g, "/");

  if (
    !filePath ||
    filePath.startsWith("/") ||
    /^[a-zA-Z]:/.test(filePath) ||
    filePath.includes("\0")
  ) {
    throw new Error("The ZIP contains an unsafe file path.");
  }

  const segments = filePath.split("/");

  if (
    segments.some(
      (segment) =>
        !segment ||
        segment === "." ||
        segment === ".." ||
        !/^[a-zA-Z0-9._-]+$/.test(segment)
    )
  ) {
    throw new Error(
      "ZIP filenames must use letters, numbers, dots, underscores and hyphens. Please rename files containing spaces or special characters."
    );
  }

  return filePath;
};

// Extract and upload a ZIP game directly to Vercel Blob
const uploadZipGame = async (newGame) => {
  const zipFile = newGame.gameFile;

  if (!(zipFile instanceof File)) {
    throw new Error("Please select a valid ZIP file.");
  }

  if (!zipFile.name.toLowerCase().endsWith(".zip")) {
    throw new Error("Only ZIP game files are supported.");
  }

  if (zipFile.size > MAX_ZIP_SIZE) {
    throw new Error("The ZIP file must not exceed 50 MB.");
  }

  if (zipFile.size === 0) {
    throw new Error("The selected ZIP file is empty.");
  }

  const zip = await JSZip.loadAsync(zipFile, {
    checkCRC32: true
  });

  const entries = Object.values(zip.files).filter(
    (entry) => !entry.dir
  );

  if (entries.length === 0) {
    throw new Error("The ZIP archive contains no files.");
  }

  if (entries.length > MAX_FILES) {
    throw new Error("A game can contain a maximum of 300 files.");
  }

  let totalSize = 0;

  const files = entries.map((entry) => {
    const safePath = validateZipPath(entry.name);
    const expectedSize = entry._data?.uncompressedSize;

    if (
      Number.isFinite(expectedSize) &&
      expectedSize > MAX_FILE_SIZE
    ) {
      throw new Error(
        `File "${safePath}" exceeds the 25 MB individual file limit.`
      );
    }

    if (Number.isFinite(expectedSize)) {
      totalSize += expectedSize;
    }

    return {
      entry,
      path: safePath
    };
  });

  if (totalSize > MAX_EXTRACTED_SIZE) {
    throw new Error("The extracted game must not exceed 200 MB.");
  }

  const indexFiles = files.filter(
    (file) => file.path.toLowerCase().split("/").pop() === "index.html"
  );

  if (indexFiles.length === 0) {
    throw new Error(
      "No index.html file was found. Your game ZIP must include an index.html file."
    );
  }

  // Prefer the shortest index.html path if multiple exist.
  const indexFile = [...indexFiles].sort(
    (a, b) => a.path.length - b.path.length
  )[0];

  const slug = createSlug(newGame.title);
  const uploadFolder = `${slug}-${createUploadId()}`;
  const blobPrefix = `arcade-games/${uploadFolder}`;

  const blobUrls = [];
  let gameUrl = "";
  let actualTotalSize = 0;

  const uploadEndpoint = `${API_URL}/games/upload-token`;

  // Upload files sequentially to avoid overwhelming the browser.
  for (let i = 0; i < files.length; i += 1) {
    const file = files[i];

    const session = await apiRequest("/games/upload-session", {
  method: "POST"
});

if (!session.uploadToken) {
  throw new Error("Could not authorize game upload.");
}
    const blob = await file.entry.async("blob");

    if (blob.size > MAX_FILE_SIZE) {
      throw new Error(
        `File "${file.path}" exceeds the 25 MB individual file limit.`
      );
    }

    actualTotalSize += blob.size;

    if (actualTotalSize > MAX_EXTRACTED_SIZE) {
      throw new Error("The extracted game exceeds the 200 MB limit.");
    }

    const pathname = `${blobPrefix}/${file.path}`;

    const uploadedBlob = await upload(pathname, blob, {
  access: "public",
  handleUploadUrl: `${API_URL}/games/upload-token`,
  contentType: getContentType(file.path),

  headers: {
    Authorization: `Bearer ${session.uploadToken}`
  },

  onUploadProgress: (progress) => {
    if (typeof newGame.onProgress === "function") {
      newGame.onProgress(progress);
    }
  }
});
    blobUrls.push(uploadedBlob.url);

    if (file.path === indexFile.path) {
      gameUrl = uploadedBlob.url;
    }
  }

  if (!gameUrl) {
    throw new Error("The game's index.html file could not be uploaded.");
  }

  // Save game metadata and uploaded asset URLs in MongoDB.
  const payload = {
    ...newGame,
    title: newGame.title,
    gameUrl,
    blobPrefix,
    blobUrls,
    originalFilename: zipFile.name,
    fileSize: actualTotalSize,
    tags: newGame.tags || [],
    controls: newGame.controls || [],
    storageType: "upload"
  };

  delete payload.gameFile;
  delete payload.onProgress;
  delete payload._id;
  delete payload.id;
  delete payload.slug;

  const data = await apiRequest("/games/blob", {
    method: "POST",
    body: JSON.stringify(payload)
  });

  if (!data?.game) {
    throw new Error("The backend did not return the created game.");
  }

  return data.game;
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
    const slug = createSlug(newGame.title);

    let data;

    // ZIP upload through Vercel Blob
    if (newGame.gameFile instanceof File) {
      const uploadedGame = await uploadZipGame(newGame);

      data = {
        game: uploadedGame
      };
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
      delete payload.onProgress;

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
