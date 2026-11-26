/**
 * ARCADE ZONE - Site Brand Configuration
 */

export const SITE_CONFIG = {
  name: 'ARCADE ZONE',
  shortName: 'ARCADE',
  tagline: 'PLAY. COMPETE. REPEAT.',
  description: 'The ultimate futuristic browser gaming platform. Experience instant high-speed arcade action, retro classics, and cyberpunk runners with zero downloads.',
  version: '2.0.0',
  foundedYear: 2026,

  // Navigation
  navLinks: [
    { label: 'Home', path: '/' },
    { label: 'All Games', path: '/games' },
    { label: 'Categories', path: '/categories' },
    { label: 'Popular', path: '/popular' },
    { label: 'New Releases', path: '/new' },
    { label: 'Leaderboard', path: '/leaderboard' },
    { label: 'Tournaments', path: '/tournaments' },
    { label: 'Community', path: '/community' },
    { label: 'About', path: '/about' },
    { label: 'Contact', path: '/contact' },
  ],

  // Social & Community Links
  socials: {
    discord: 'https://discord.gg',
    twitter: 'https://x.com',
    github: 'https://github.com',
    youtube: 'https://youtube.com',
  },

  // Contact info
  contact: {
    email: 'support@arcadezone.io',
    address: 'Neo-Tokyo Cyber Corridor, Level 99',
    responseHours: '24/7 Gamer Support',
  },

  // Admin access default
  admin: {
    defaultUsername: 'admin',
    defaultPassword: 'cyberarcade2099',
  }
};