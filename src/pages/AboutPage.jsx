import React from 'react';
import { SITE_CONFIG } from '../config/site';
import { Gamepad2, Zap, ShieldCheck, Terminal, Heart, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

const AboutPage = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Title */}
      <div className="text-center max-w-2xl mx-auto">
        <span className="text-xs font-orbitron font-bold tracking-widest text-neon-cyan uppercase">
          MISSION BRIEFING
        </span>
        <h1 className="font-orbitron font-black text-3xl sm:text-5xl text-white tracking-wide mt-2">
          ABOUT {SITE_CONFIG.name}
        </h1>
        <p className="text-gray-400 text-sm sm:text-base mt-3 leading-relaxed">
          Pioneering the next era of browser-based gaming with zero installation barriers, instantaneous WebGL performance, and community-driven high score competitions.
        </p>
      </div>

      {/* Origin Story */}
      <div className="p-8 rounded-2xl glass-cyber-glow border border-cyber-border space-y-4">
        <h2 className="font-orbitron font-bold text-xl text-neon-pink">
          THE ARCADE ZONE VISION
        </h2>
        <p className="text-gray-300 text-sm leading-relaxed">
          Founded in 2026, {SITE_CONFIG.name} was engineered to restore the pure, unadulterated joy of walking into a classic 1980s neon arcade—reimagined with modern WebGL, Three.js 3D acceleration, and modern frontend architecture.
        </p>
        <p className="text-gray-300 text-sm leading-relaxed">
          Unlike modern app stores bogged down by 50GB downloads, invasive trackers, and endless loading screens, every title on Arcade Zone launches instantaneously in your web browser. From cyberpunk endless runners with custom synthesized audio to retro space shooters and puzzle decryption matrices, our games deliver immediate 60fps action across mobile and desktop.
        </p>
      </div>

      {/* Platform Architecture Highlights */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl glass-cyber border border-cyber-border">
          <Zap className="w-8 h-8 text-neon-cyan mb-4" />
          <h3 className="font-orbitron font-bold text-base text-white mb-2">
            100% Modular Registry
          </h3>
          <p className="text-gray-400 text-xs leading-relaxed">
            Our central game registration architecture allows developers to drop in new HTML5 canvas, WebGL, or iframe games by adding a folder and registering metadata in one configuration file.
          </p>
        </div>

        <div className="p-6 rounded-2xl glass-cyber border border-cyber-border">
          <Terminal className="w-8 h-8 text-neon-pink mb-4" />
          <h3 className="font-orbitron font-bold text-base text-white mb-2">
            Independent Game Sandboxing
          </h3>
          <p className="text-gray-400 text-xs leading-relaxed">
            Each game runs in its own isolated environment with dedicated assets, input controllers, sound synthesizers, and localStorage key namespaces.
          </p>
        </div>

        <div className="p-6 rounded-2xl glass-cyber border border-cyber-border">
          <ShieldCheck className="w-8 h-8 text-neon-green mb-4" />
          <h3 className="font-orbitron font-bold text-base text-white mb-2">
            Ready for Full-Stack Scaling
          </h3>
          <p className="text-gray-400 text-xs leading-relaxed">
            Built with clean React Router, Tailwind CSS, and modular services ready to seamlessly bridge from localStorage to a Node.js + Express + MongoDB backend whenever you're ready.
          </p>
        </div>
      </div>

      {/* Call to action */}
      <div className="p-8 rounded-2xl glass-cyber border border-neon-cyan text-center space-y-4">
        <h3 className="font-orbitron font-bold text-2xl text-white">
          READY TO PILOT THE RUNNER?
        </h3>
        <p className="text-gray-400 text-sm max-w-md mx-auto">
          Explore our premier flagship title, Neon Cyber Runner, or discover our classic arcade library.
        </p>
        <Link
          to="/game/neon-cyber-runner"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-pink text-white font-orbitron font-bold text-xs tracking-wider shadow-neon-cyan"
        >
          <span>LAUNCH NEON CYBER RUNNER</span>
        </Link>
      </div>

    </div>
  );
};

export default AboutPage;

