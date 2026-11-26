import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { GameProvider } from './context/GameContext';
import { AuthProvider } from './context/AuthContext';

// Common Components
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import Toast from './components/common/Toast';
import ParticleCanvas from './components/common/ParticleCanvas';
import CommandPalette from './components/common/CommandPalette';
import AdminRoute from './components/admin/AdminRoute';

// Pages

import HomePage from './pages/HomePage';
import AllGamesPage from './pages/AllGamesPage';
import CategoriesPage from './pages/CategoriesPage';
import PopularGamesPage from './pages/PopularGamesPage';
import NewGamesPage from './pages/NewGamesPage';
import GamePlayerPage from './pages/GamePlayerPage';
import ProfilePage from './pages/ProfilePage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import LoginPage from './pages/LoginPage';

import LeaderboardPage from './pages/LeaderboardPage';
import TournamentsPage from './pages/TournamentsPage';
import CommunityPage from './pages/CommunityPage';
// Scroll to top on route change helper
const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

// 404 Not Found Component
const NotFoundPage = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4 py-20">
    <span className="font-orbitron font-black text-7xl text-neon-pink">404</span>
    <h2 className="font-orbitron font-bold text-2xl text-white mt-4">SECTOR DISCONNECTED</h2>
    <p className="text-gray-400 text-sm mt-2 max-w-sm">
      The sector coordinate you requested does not exist in the cyber matrix.
    </p>
    <a
      href="/"
      className="mt-6 px-6 py-2.5 rounded-lg bg-cyber-navy border border-neon-cyan text-neon-cyan font-orbitron text-xs font-bold"
    >
      RETURN TO ARCADE HOME
    </a>
  </div>
);

function App() {
  const [isCommandOpen, setIsCommandOpen] = React.useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsCommandOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <Router>
      <AuthProvider>
        <GameProvider>
          <div className="relative min-h-screen flex flex-col bg-cyber-dark text-white font-rajdhani overflow-x-hidden">
            {/* Ambient Interactive Particle Canvas */}
            <ParticleCanvas />

            {/* Global Command Palette */}
            <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />

            {/* Scroll reset */}
            <ScrollToTop />

            {/* Global Toast Notification */}
            <Toast />

            {/* Main Header Navbar */}
            <Navbar onOpenCommand={() => setIsCommandOpen(true)} />

            {/* Viewport Router Pages */}
            <main className="flex-1 relative z-10">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/games" element={<AllGamesPage />} />
                <Route path="/categories" element={<CategoriesPage />} />
                <Route path="/popular" element={<PopularGamesPage />} />
                <Route path="/new" element={<NewGamesPage />} />
                <Route path="/game/:gameId" element={<GamePlayerPage />} /> 
                <Route path="/profile" element={<ProfilePage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />
                <Route path="/leaderboard" element={<LeaderboardPage />} />
                <Route path="/tournaments" element={<TournamentsPage />} />
                <Route path="/community" element={<CommunityPage />} />                
                <Route
                  path="/admin"
                  element={
                    <AdminRoute>
                      <AdminDashboardPage />
                    </AdminRoute>
                  }
                />
                <Route
  path="/login"
  element={<LoginPage initialMode="login" />}
/>

<Route
  path="/signup"
  element={<LoginPage initialMode="register" />}
/>
                <Route path="*" element={<NotFoundPage />} />
              </Routes>
            </main>

            {/* Global Footer */}
            <Footer />
          </div>
        </GameProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;

