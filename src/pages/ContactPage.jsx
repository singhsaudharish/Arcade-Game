import React, { useState } from 'react';
import { SITE_CONFIG } from '../config/site';
import { useAuth } from '../context/AuthContext';
import { Mail, MessageSquare, Send, CheckCircle, HelpCircle, MapPin } from 'lucide-react';

const ContactPage = () => {
  const { showToast } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: 'General Feedback',
    message: ''
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.message) {
      showToast('Please fill out all required transmission fields.', 'error');
      return;
    }
    setIsSubmitted(true);
    showToast('Transmission received! Arcade Support will reply shortly.', 'success');
    setFormData({ name: '', email: '', subject: 'General Feedback', message: '' });
  };

  const faqs = [
    {
      q: 'How do I add my own custom game to Arcade Zone?',
      a: 'Simply place your game files into /public/games/<your-game-folder>/ and register its metadata in src/data/games.js or use the Admin Dashboard! It will instantly appear across the platform.'
    },
    {
      q: 'Do games require any downloads or plugin installations?',
      a: 'No. All games run directly inside your web browser via standard HTML5, Canvas, and WebGL APIs.'
    },
    {
      q: 'Are high scores saved across sessions?',
      a: 'Yes! High scores, favorite games, and play history are saved in your browser via localStorage.'
    },
    {
      q: 'Can I play on my mobile phone or tablet?',
      a: 'Yes, Arcade Zone and our games feature full responsive mobile touch controls, swipe gestures, and virtual on-screen buttons.'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      
      {/* Title */}
      <div className="text-center max-w-xl mx-auto">
        <span className="text-xs font-orbitron font-bold tracking-widest text-neon-cyan uppercase">
          COMMUNICATION TERMINAL
        </span>
        <h1 className="font-orbitron font-black text-3xl sm:text-5xl text-white tracking-wide mt-2">
          CONTACT & SUPPORT
        </h1>
        <p className="text-gray-400 text-sm mt-3">
          Have feedback, game recommendations, or technical inquiries? Transmit your message below.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Contact Form */}
        <div className="lg:col-span-7 glass-cyber-glow rounded-2xl border border-cyber-border p-6 sm:p-8">
          <h2 className="font-orbitron font-bold text-xl text-white mb-6 flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-neon-pink" />
            <span>TRANSMIT DISPATCH</span>
          </h2>

          {isSubmitted ? (
            <div className="py-12 text-center space-y-4">
              <CheckCircle className="w-16 h-16 text-neon-green mx-auto" />
              <h3 className="font-orbitron font-bold text-xl text-white">
                DISPATCH TRANSMITTED SUCCESSFULLY
              </h3>
              <p className="text-gray-400 text-sm max-w-sm mx-auto">
                Thank you for contacting Arcade Zone. Our game architects have received your transmission.
              </p>
              <button
                onClick={() => setIsSubmitted(false)}
                className="px-6 py-2 rounded-lg bg-cyber-navy border border-neon-cyan text-neon-cyan font-orbitron text-xs font-bold"
              >
                SEND ANOTHER MESSAGE
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-orbitron font-bold text-gray-300 uppercase mb-1">
                    Your Name / Gamer Tag *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. CyberGamer_99"
                    className="w-full bg-cyber-navy border border-cyber-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-neon-cyan"
                  />
                </div>

                <div>
                  <label className="block text-xs font-orbitron font-bold text-gray-300 uppercase mb-1">
                    Your Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="operator@cybermail.com"
                    className="w-full bg-cyber-navy border border-cyber-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-neon-cyan"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-orbitron font-bold text-gray-300 uppercase mb-1">
                  Inquiry Topic
                </label>
                <select
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full bg-cyber-navy border border-cyber-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-neon-cyan cursor-pointer"
                >
                  <option value="General Feedback">General Feedback</option>
                  <option value="Game Suggestion">Game Suggestion / Request</option>
                  <option value="Bug Report">Bug / Glitch Report</option>
                  <option value="Developer Partnership">Developer Partnership / Game Submission</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-orbitron font-bold text-gray-300 uppercase mb-1">
                  Your Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="State your feedback, issue, or proposition..."
                  className="w-full bg-cyber-navy border border-cyber-border rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-neon-cyan"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-neon-pink to-neon-cyan hover:from-neon-cyan hover:to-neon-pink text-white font-orbitron font-bold text-xs tracking-widest transition flex items-center justify-center gap-2 shadow-neon-pink"
              >
                <Send className="w-4 h-4" />
                <span>SEND TRANSMISSION</span>
              </button>
            </form>
          )}
        </div>

        {/* Info & FAQ */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-6 rounded-2xl glass-cyber border border-cyber-border space-y-4">
            <h3 className="font-orbitron font-bold text-base text-white tracking-wider flex items-center gap-2">
              <Mail className="w-4 h-4 text-neon-cyan" />
              <span>DIRECT DISPATCH CHANNELS</span>
            </h3>

            <div className="space-y-3 text-xs text-gray-300">
              <div className="flex items-center gap-3 p-3 rounded-xl bg-cyber-navy border border-cyber-border">
                <Mail className="w-5 h-5 text-neon-cyan" />
                <div>
                  <span className="block font-bold text-white">Support Email</span>
                  <span>{SITE_CONFIG.contact.email}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 p-3 rounded-xl bg-cyber-navy border border-cyber-border">
                <MapPin className="w-5 h-5 text-neon-pink" />
                <div>
                  <span className="block font-bold text-white">HQ Coordinates</span>
                  <span>{SITE_CONFIG.contact.address}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Quick FAQ */}
          <div className="p-6 rounded-2xl glass-cyber border border-cyber-border space-y-4">
            <h3 className="font-orbitron font-bold text-base text-white tracking-wider flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-neon-yellow" />
              <span>FREQUENTLY ASKED QUESTIONS</span>
            </h3>

            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-cyber-navy/70 border border-cyber-border text-xs">
                  <h4 className="font-orbitron font-bold text-neon-cyan mb-1">
                    Q: {faq.q}
                  </h4>
                  <p className="text-gray-300 leading-relaxed">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
};

export default ContactPage;

