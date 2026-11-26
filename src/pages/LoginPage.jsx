
import React, { useState, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  Gamepad2,
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const {
    login,
    register,
    isAuthenticated,
    authLoading
  } = useAuth();

  const [mode, setMode] = useState(
    location.pathname === "/signup" ? "register" : "login"
  );

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: ""
  });

  const [error, setError] = useState("");

  // Redirect authenticated players
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      navigate("/profile", { replace: true });
    }
  }, [authLoading, isAuthenticated, navigate]);

  // Keep the form mode synchronized with the URL
  useEffect(() => {
    setMode(location.pathname === "/signup" ? "register" : "login");
    setError("");
  }, [location.pathname]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const switchMode = (nextMode) => {
    setError("");
    setForm({
      username: "",
      email: "",
      password: "",
      confirmPassword: ""
    });

    setShowPassword(false);
    setShowConfirmPassword(false);

    navigate(nextMode === "register" ? "/signup" : "/login");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (mode === "register") {
      if (!/^[a-zA-Z0-9_]{3,20}$/.test(form.username.trim())) {
        setError("Username must be 3-20 characters using letters, numbers or underscores.");
        return;
      }

      if (form.password.length < 8) {
        setError("Password must contain at least 8 characters.");
        return;
      }

      if (form.password !== form.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setLoading(true);

    try {
      let result;

      if (mode === "register") {
        // Never send confirmPassword to the backend
        result = await register({
          username: form.username.trim(),
          email: form.email.trim(),
          password: form.password
        });
      } else {
        result = await login(
          form.email.trim(),
          form.password
        );
      }

      if (result?.success) {
        navigate("/profile", { replace: true });
      } else {
        setError(result?.message || "Authentication failed. Please try again.");
      }
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-neon-cyan w-8 h-8" />
      </div>
    );
  }

  if (isAuthenticated) {
    return (
      <div className="min-h-[85vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-neon-cyan w-8 h-8" />
      </div>
    );
  }

  return (
    <main className="relative min-h-[85vh] w-full flex items-center justify-center px-4 py-12 overflow-hidden">

      {/* Background Effects */}
      <div className="absolute w-72 h-72 bg-neon-purple/10 blur-[100px] rounded-full top-10 left-0 pointer-events-none" />
      <div className="absolute w-72 h-72 bg-neon-cyan/10 blur-[100px] rounded-full bottom-10 right-0 pointer-events-none" />

      {/* Authentication Card */}
      <div className="relative z-10 w-full max-w-lg mx-auto glass-cyber-glow border border-cyber-border rounded-3xl p-6 sm:p-8 md:p-10 shadow-2xl">

        {/* Logo */}
        <div className="text-center mb-7">

          <div className="w-16 h-16 mx-auto rounded-2xl bg-cyber-navy border border-neon-cyan/40 flex items-center justify-center text-neon-cyan shadow-neon-cyan mb-4">
            <Gamepad2 className="w-9 h-9" />
          </div>

          <h1 className="font-orbitron font-black text-2xl text-white tracking-wider">
            ARCADE <span className="text-neon-cyan">ZONE</span>
          </h1>

          <p className="text-xs text-gray-400 mt-2 tracking-widest">
            PLAY. COMPETE. REPEAT.
          </p>
        </div>

        {/* Login / Signup Tabs */}
        <div className="grid grid-cols-2 bg-cyber-navy rounded-xl p-1 mb-7">

          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`py-3 rounded-lg text-xs font-orbitron font-bold transition ${
              mode === "login"
                ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            LOGIN
          </button>

          <button
            type="button"
            onClick={() => switchMode("register")}
            className={`py-3 rounded-lg text-xs font-orbitron font-bold transition ${
              mode === "register"
                ? "bg-gradient-to-r from-neon-purple to-neon-cyan text-white"
                : "text-gray-400 hover:text-white"
            }`}
          >
            SIGN UP
          </button>

        </div>

        {/* Heading */}
        <h2 className="text-white font-orbitron font-bold text-lg mb-1">
          {mode === "login"
            ? "WELCOME BACK, PLAYER"
            : "CREATE YOUR ACCOUNT"}
        </h2>

        <p className="text-gray-400 text-xs mb-6">
          {mode === "login"
            ? "Enter your credentials to continue gaming."
            : "Join the arcade and start your gaming journey."}
        </p>

        {/* Error Message */}
        {error && (
          <div
            role="alert"
            className="mb-5 p-3 rounded-lg bg-neon-pink/10 border border-neon-pink/50 text-neon-pink text-xs"
          >
            {error}
          </div>
        )}

        {/* Authentication Form */}
        <form onSubmit={handleSubmit} className="space-y-4">

          {/* Username */}
          {mode === "register" && (
            <div>
              <label className="text-xs text-gray-300 font-semibold block mb-2">
                USERNAME
              </label>

              <div className="relative">
                <User className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />

                <input
                  type="text"
                  name="username"
                  required
                  minLength={3}
                  maxLength={20}
                  pattern="[a-zA-Z0-9_]+"
                  value={form.username}
                  onChange={handleChange}
                  placeholder="Choose your gamer tag"
                  autoComplete="username"
                  className="w-full bg-cyber-navy border border-cyber-border rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-neon-cyan transition"
                />
              </div>
            </div>
          )}

          {/* Email */}
          <div>
            <label className="text-xs text-gray-300 font-semibold block mb-2">
              EMAIL ADDRESS
            </label>

            <div className="relative">
              <Mail className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />

              <input
                type="email"
                name="email"
                required
                value={form.email}
                onChange={handleChange}
                placeholder="player@example.com"
                autoComplete="email"
                className="w-full bg-cyber-navy border border-cyber-border rounded-xl pl-10 pr-4 py-3 text-sm text-white outline-none focus:border-neon-cyan transition"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="text-xs text-gray-300 font-semibold block mb-2">
              PASSWORD
            </label>

            <div className="relative">
              <Lock className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                required
                minLength={8}
                maxLength={72}
                value={form.password}
                onChange={handleChange}
                placeholder="Enter your password"
                autoComplete={
                  mode === "login"
                    ? "current-password"
                    : "new-password"
                }
                className="w-full bg-cyber-navy border border-cyber-border rounded-xl pl-10 pr-12 py-3 text-sm text-white outline-none focus:border-neon-cyan transition"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-gray-500 hover:text-neon-cyan"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword
                  ? <EyeOff className="w-4 h-4" />
                  : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          {mode === "register" && (
            <div>
              <label className="text-xs text-gray-300 font-semibold block mb-2">
                CONFIRM PASSWORD
              </label>

              <div className="relative">
                <ShieldCheck className="absolute left-3 top-3.5 w-4 h-4 text-gray-500" />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  required
                  maxLength={72}
                  value={form.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  className="w-full bg-cyber-navy border border-cyber-border rounded-xl pl-10 pr-12 py-3 text-sm text-white outline-none focus:border-neon-cyan transition"
                />

                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-3.5 text-gray-500 hover:text-neon-cyan"
                  aria-label={showConfirmPassword ? "Hide confirmation" : "Show confirmation"}
                >
                  {showConfirmPassword
                    ? <EyeOff className="w-4 h-4" />
                    : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {form.confirmPassword &&
                form.password === form.confirmPassword && (
                  <p className="text-neon-green text-xs mt-2 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Passwords match
                  </p>
                )}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-gradient-to-r from-neon-purple to-neon-cyan hover:opacity-90 disabled:opacity-50 text-white font-orbitron font-bold text-xs tracking-widest flex items-center justify-center gap-2 transition shadow-neon-purple mt-5"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                PLEASE WAIT...
              </>
            ) : (
              <>
                {mode === "login"
                  ? "ENTER ARCADE"
                  : "CREATE ACCOUNT"}

                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Security */}
        <div className="mt-6 text-center">
          <p className="text-gray-500 text-[11px] flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-neon-cyan" />
            Secure player authentication
          </p>
        </div>

        {/* Back Home */}
        <div className="text-center mt-5">
          <Link
            to="/"
            className="text-xs text-gray-400 hover:text-neon-cyan transition"
          >
            ← Back to Arcade Home
          </Link>
        </div>

      </div>
    </main>
  );
};

export default LoginPage;
