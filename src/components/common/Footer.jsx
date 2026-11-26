import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SITE_CONFIG } from '../../config/site';
import { useAuth } from '../../context/AuthContext';
import { CATEGORIES } from '../../data/categories';
import { 
  Gamepad2, 
  Send, 
  CheckCircle, 
  ShieldCheck, 
  Sparkles, 
  Terminal 
} from 'lucide-react';

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { showToast } = useAuth();

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      showToast('Please enter a valid cyber email address.', 'error');
      return;
    }
    setSubscribed(true);
    showToast('★ Welcome to the Inner Cyber Ring! Access code dispatched. ★', 'success');
    setEmail('');
  };

  return (
    <footer className="mt-24 border-t border-cyber-border bg-cyber-darker relative overflow-hidden z-10">
      {/* Top glowing ambient line */}
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-neon-cyan to-neon-pink" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">
          
          {/* Brand Column */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-pink p-[1.5px]">
                <div className="w-full h-full bg-cyber-navy rounded-[10px] flex items-center justify-center">
                  <Gamepad2 className="w-5 h-5 text-neon-cyan" />
                </div>
              </div>
              <span className="font-orbitron font-black text-2xl tracking-wider text-white">
                {SITE_CONFIG.name}
              </span>
            </Link>

            <p className="text-gray-400 text-sm max-w-md leading-relaxed">
              {SITE_CONFIG.description}
            </p>

            {/* Newsletter Subscription */}
            <div className="pt-2">
              <span className="block text-xs font-orbitron font-bold uppercase tracking-wider text-neon-cyan mb-2">
                JOIN THE CYBER NEWSLETTER
              </span>
              <form onSubmit={handleSubscribe} className="flex gap-2 max-w-md">
                <input
                  type="email"
                  placeholder="Enter your email..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 bg-cyber-navy border border-cyber-border rounded-lg px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-neon-cyan"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-gradient-to-r from-neon-purple to-neon-pink hover:from-neon-pink hover:to-neon-cyan text-white font-orbitron text-xs font-bold tracking-wider transition flex items-center gap-1.5 shadow-neon-pink"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>JOIN</span>
                </button>
              </form>
              {subscribed && (
                <span className="inline-flex items-center gap-1 text-xs text-neon-green mt-2 font-semibold">
                  <CheckCircle className="w-3.5 h-3.5" /> Subscribed successfully!
                </span>
              )}
            </div>
          </div>

          {/* Categories Column */}
          <div>
            <h4 className="font-orbitron font-bold text-sm tracking-widest text-white mb-4 uppercase">
              Top Categories
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              {CATEGORIES.slice(0, 5).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to={`/categories`}
                    className="hover:text-neon-cyan transition flex items-center gap-1.5 group"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-cyber-border group-hover:bg-neon-cyan transition" />
                    <span>{cat.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Platform Navigation */}
          <div>
            <h4 className="font-orbitron font-bold text-sm tracking-widest text-white mb-4 uppercase">
              Platform
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link to="/games" className="hover:text-neon-pink transition">
                  Browse All Games
                </Link>
              </li>
              <li>
                <Link to="/popular" className="hover:text-neon-pink transition">
                  Popular & Trending
                </Link>
              </li>
              <li>
                <Link to="/new" className="hover:text-neon-pink transition">
                  New Releases
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-neon-pink transition">
                  Player Dashboard
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-neon-purple transition flex items-center gap-1">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Admin Terminal</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Info & Legal */}
          <div>
            <h4 className="font-orbitron font-bold text-sm tracking-widest text-white mb-4 uppercase">
              Company
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About Arcade Zone
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white transition">
                  Contact & Support
                </Link>
              </li>
              <li>
                <span className="text-gray-500 cursor-not-allowed">
                  Privacy Protocol
                </span>
              </li>
              <li>
                <span className="text-gray-500 cursor-not-allowed">
                  Terms of Service
                </span>
              </li>
            </ul>

            {/* Operational Status */}
            <div className="mt-6 p-3 rounded-lg bg-cyber-navy/60 border border-cyber-border text-xs">
              <div className="flex items-center gap-2 text-neon-green font-orbitron font-bold">
                <span className="w-2 h-2 rounded-full bg-neon-green animate-ping" />
                <span>ALL SERVERS ONLINE</span>
              </div>
              <span className="text-[11px] text-gray-400 block mt-0.5">
                Latency: 12ms // 0% Loss
              </span>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-10 mt-10 border-t border-cyber-border flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>
            &copy; {new Date().getFullYear()} {SITE_CONFIG.name}. Built for extreme arcade performance.
          </p>
          <div className="flex items-center gap-6">
            <a href={SITE_CONFIG.socials.discord} target="_blank" rel="noreferrer" className="hover:text-neon-cyan transition">
              Discord
            </a>
            <a href={SITE_CONFIG.socials.twitter} target="_blank" rel="noreferrer" className="hover:text-neon-cyan transition">
              Twitter / X
            </a>
            <a href={SITE_CONFIG.socials.github} target="_blank" rel="noreferrer" className="hover:text-neon-cyan transition">
              GitHub
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;

