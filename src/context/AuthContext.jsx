
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from "react";

const AuthContext = createContext(null);

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Guest profile shown when nobody is logged in.
// This is UI-only data, not an authenticated account.
const guestPlayer = {
  id: null,
  gamerTag: "CYBER_RUNNER_99",
  username: "CYBER_RUNNER_99",
  email: "",
  avatar: "⚡",
  role: "guest",
  level: 1,
  xp: 0,
  joinedDate: "",
  title: "New Challenger",
  achievements: [],
  stats: {
    gamesPlayed: 0,
    totalPlayTime: 0,
    highScore: 0
  }
};

const mapPlayer = (data) => ({
  ...guestPlayer,
  ...data,
  id: data.id || data._id,
  gamerTag: data.username || "PLAYER",
  username: data.username || "PLAYER",
  avatar:
    data.avatar === "default-avatar" || !data.avatar
      ? "⚡"
      : data.avatar,
  joinedDate: data.createdAt
    ? new Date(data.createdAt).toISOString().slice(0, 10)
    : "",
  stats: {
    ...guestPlayer.stats,
    ...(data.stats || {})
  },
  achievements: data.achievements || []
});

export const AuthProvider = ({ children }) => {
  const [player, setPlayer] = useState(guestPlayer);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const isAdmin = isAuthenticated && player.role === "admin";

  const showToast = useCallback((message, type = "info") => {
    setToast({
      message,
      type,
      id: Date.now()
    });

    setTimeout(() => {
      setToast(null);
    }, 3200);
  }, []);

  // Common API request helper.
  // credentials: "include" sends the HttpOnly authentication cookie.
  const apiRequest = useCallback(async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {})
      }
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong");
    }

    return data;
  }, []);

  // Restore an existing login session when the app opens.
  useEffect(() => {
    let active = true;

    const restoreSession = async () => {
      try {
        const data = await apiRequest("/api/auth/me");

        if (!active) return;

        setPlayer(mapPlayer(data.player));
        setIsAuthenticated(true);
      } catch {
        if (!active) return;

        setPlayer(guestPlayer);
        setIsAuthenticated(false);
      } finally {
        if (active) setAuthLoading(false);
      }
    };

    restoreSession();

    return () => {
      active = false;
    };
  }, [apiRequest]);

  // Register a new player.
  const register = async (formData) => {
    try {
      const data = await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password
        })
      });

      setPlayer(mapPlayer(data.player));
      setIsAuthenticated(true);

      showToast("Welcome to ARCADE ZONE!", "success");

      return { success: true, player: data.player };
    } catch (error) {
      showToast(error.message, "error");
      return { success: false, message: error.message };
    }
  };

  // Login an existing player.
  const login = async (email, password) => {
    try {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password })
      });

      setPlayer(mapPlayer(data.player));
      setIsAuthenticated(true);

      showToast("Login successful. Welcome back!", "success");

      return { success: true, player: data.player };
    } catch (error) {
      showToast(error.message, "error");
      return { success: false, message: error.message };
    }
  };

  // Admin login uses the same backend authentication.
  // An account must already have the admin role in MongoDB.
  const loginAdmin = async (email, password) => {
    const result = await login(email, password);

    if (!result.success) return false;

    if (result.player.role !== "admin") {
      await logout(false);
      showToast("Admin access required.", "error");
      return false;
    }

    showToast("Admin access granted.", "success");
    return true;
  };

  // Logout and clear the server authentication cookie.
  const logout = async (showMessage = true) => {
    try {
      await apiRequest("/api/auth/logout", {
        method: "POST"
      });
    } catch (error) {
      console.error("Logout request failed:", error.message);
    } finally {
      setPlayer(guestPlayer);
      setIsAuthenticated(false);

      if (showMessage) {
        showToast("You have been logged out.", "info");
      }
    }
  };

  const logoutAdmin = () => logout();



  // Save profile changes permanently in MongoDB.
  const updateProfile = async (updates) => {
    try {
      const data = await apiRequest("/api/auth/profile", {
        method: "PATCH",
        body: JSON.stringify({
          username: updates.username,
          avatar: updates.avatar
        })
      });

      const updatedPlayer = mapPlayer(data.player);

      setPlayer(updatedPlayer);
      showToast("Profile saved successfully!", "success");

      return {
        success: true,
        player: updatedPlayer
      };
    } catch (error) {
      showToast(error.message, "error");

      return {
        success: false,
        message: error.message
      };
    }
  };

  // Temporary client-side profile updates for existing UI components.
  // These updates are not yet synchronized with MongoDB.
  const updatePlayer = (updates) => {
    setPlayer((previous) => ({
      ...previous,
      ...updates
    }));

    showToast("Player profile updated!", "success");
  };

  // Temporary local XP update.
  // A secure server-side score/XP endpoint will replace this later.
  const addXp = (amount) => {
    if (!isAuthenticated || !Number.isFinite(amount) || amount <= 0) {
      return;
    }

    setPlayer((previous) => {
      const newXp = previous.xp + amount;
      const newLevel = Math.floor(newXp / 1000) + 1;

      if (newLevel > previous.level) {
        showToast(
          `★ LEVEL UP! You reached Level ${newLevel}! ★`,
          "success"
        );
      }

      return {
        ...previous,
        xp: newXp,
        level: newLevel
      };
    });
  };

  return (
    <AuthContext.Provider
      value={{
  player,
  isAdmin,
  isAuthenticated,
  authLoading,
  register,
  login,
  loginAdmin,
  logout,
  logoutAdmin,
  updatePlayer,
  updateProfile,
  addXp,
  toast,
  showToast
}}
      
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }

  return context;
};
