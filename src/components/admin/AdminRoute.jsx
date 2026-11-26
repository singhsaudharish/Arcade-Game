
import React, { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import {
  ShieldCheck,
  Terminal,
  ArrowRight,
  Loader2
} from "lucide-react";
import { SITE_CONFIG } from "../../config/site";

const AdminRoute = ({ children }) => {
  const { isAdmin, loginAdmin, authLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setLoading(true);

    try {
      const success = await loginAdmin(email, password);

      if (!success) {
        setError("ACCESS DENIED. Admin authorization required.");
      }
    } catch {
      setError("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-neon-purple" />
      </div>
    );
  }

  if (isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md glass-cyber-glow rounded-2xl border border-neon-purple p-8 shadow-neon-purple/30 relative">

        <div className="text-center mb-6">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-cyber-navy border border-neon-purple flex items-center justify-center text-neon-purple mb-3 shadow-neon-purple/40">
            <Terminal className="w-7 h-7" />
          </div>

          <h2 className="font-orbitron font-black text-2xl text-white tracking-wider">
            ADMIN TERMINAL
          </h2>

          <p className="text-xs text-gray-400 font-semibold mt-1">
            {SITE_CONFIG.name} // Security Protocol Level 9
          </p>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-lg bg-neon-pink/10 border border-neon-pink text-neon-pink text-xs font-semibold text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block text-xs font-orbitron font-bold text-gray-300 uppercase mb-1.5">
              Administrator Email
            </label>

            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@example.com"
              className="w-full bg-cyber-navy border border-cyber-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-neon-purple focus:ring-1 focus:ring-neon-purple"
            />
          </div>

          <div>
            <label className="block text-xs font-orbitron font-bold text-gray-300 uppercase mb-1.5">
              Security Cipher
            </label>

            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full bg-cyber-navy border border-cyber-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-neon-purple focus:ring-1 focus:ring-neon-purple"
            />
          </div>

          <div className="p-3 rounded-lg bg-cyber-navy/80 border border-cyber-border text-[11px] text-gray-400 text-center">
            <ShieldCheck className="w-5 h-5 text-neon-cyan mx-auto mb-1" />
            Secure administrator authentication.
            <br />
            Authorized admin accounts only.
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-neon-purple to-neon-pink hover:from-neon-pink hover:to-neon-cyan disabled:opacity-50 text-white font-orbitron font-bold text-xs tracking-widest transition flex items-center justify-center gap-2 shadow-neon-purple"
          >
            <span>
              {loading ? "AUTHENTICATING..." : "AUTHENTICATE OPERATOR"}
            </span>

            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
          </button>

        </form>
      </div>
    </div>
  );
};

export default AdminRoute;
