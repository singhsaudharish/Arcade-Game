/**
 * ARCADE ZONE - Central Game Registry
 * 
 * TO ADD A NEW GAME TO THE PLATFORM:
 * 1. Place your game files into a new subfolder in /public/games/<your-game-slug>/
 * 2. Add an entry to the INITIAL_GAMES array below with your metadata.
 * 3. That's it! The game will automatically appear across the Home Page, Library,
 *    Categories, Search, Filtering, and get its own dedicated Game Player page.
 */

export const INITIAL_GAMES = [
  {
    id: 'neon-cyber-runner',
    title: 'Neon Cyber Runner',
    slug: 'neon-cyber-runner',
    category: 'cyberpunk',
    categoryName: 'Cyberpunk & Sci-Fi',
    thumbnail: 'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1600&q=80',
    shortDescription: 'High-speed 3D cyberpunk endless runner through the neon skyscrapers of Neo-Kyoto. Jump hurdles, slide under lasers, and collect glowing power credits.',
    fullDescription: 'Take control of an agile cybernetic runner in this intense 3D endless runner built with Three.js. Navigate a blazing 3-lane neon highway suspended high above a futuristic cyberpunk megalopolis. Dodge security monoliths, leap over energy barriers, slide underneath deadly floating laser gates, and collect power-ups including Energy Shields, Coin Magnets, and 2X Multiplier matrices. Features responsive controls, speed scaling up to 200+ KM/H, and an authentic procedural synthwave soundtrack!',
    rating: 4.9,
    ratingCount: 3824,
    plays: 84210,
    featured: true,
    isPopular: true,
    isNew: false,
    releaseDate: '2026-11-01',
    developer: 'Arcade Zone Studios',
    gameType: 'iframe',
    gameUrl: '/games/neon-cyber-runner/index.html',
    aspectRatio: '16/9',
    highScoreKey: 'ncr_highscore',
    tags: ['Cyberpunk', '3D', 'Three.js', 'Endless Runner', 'Synthwave', 'Fast-Paced'],
    controls: [
      { key: '← / → or A / D', action: 'Change Lanes' },
      { key: 'Spacebar / ↑ / W', action: 'Jump over Barriers' },
      { key: '↓ or S', action: 'Slide under Lasers' },
      { key: 'Esc / P', action: 'Pause / Resume Game' },
      { key: 'Touch / Swipe', action: 'Mobile Swipe & On-Screen Buttons' }
    ]
  },
  {
    id: 'cyber-brick-breaker',
    title: 'Cyber Brick Breaker',
    slug: 'cyber-brick-breaker',
    category: 'arcade',
    categoryName: 'Classic Arcade',
    thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=1600&q=80',
    shortDescription: 'Neon Arkanoid with explosive laser paddle blaster, multiball splitters, firewall shields, and cyber quantum brick types.',
    fullDescription: 'A modern neon re-imagining of the classic arcade brick breaker! Control an electrified cyber paddle reflecting high-velocity plasma balls against fortified cyber security blocks. Collect dropped modules to unlock Twin Lasers, Triple Multiball, Extended Plasma Bar, and Heavy Bombs. Features escalating wave difficulty, particle debris physics, and punchy synthesized sound effects.',
    rating: 4.8,
    ratingCount: 2190,
    plays: 49300,
    featured: false,
    isPopular: true,
    isNew: true,
    releaseDate: '2026-11-05',
    developer: 'CyberByte Labs',
    gameType: 'iframe',
    gameUrl: '/games/cyber-brick-breaker/index.html',
    aspectRatio: '16/9',
    highScoreKey: 'cbb_highscore',
    tags: ['Arcade', 'Breakout', 'Neon', 'Canvas', 'Retro', 'Action'],
    controls: [
      { key: '← / → or Mouse', action: 'Move Paddle' },
      { key: 'Spacebar / Click', action: 'Launch Ball / Fire Lasers' },
      { key: 'P', action: 'Pause Game' }
    ]
  },
  {
    id: 'neon-space-defender',
    title: 'Neon Space Defender',
    slug: 'neon-space-defender',
    category: 'space',
    categoryName: 'Space & Shooters',
    thumbnail: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1506703719100-a0f3a48c0f86?auto=format&fit=crop&w=1600&q=80',
    shortDescription: 'Retro-futuristic space combat interceptor against swarms of alien drone dreadnoughts, plasma barrages, and hyper-lasers.',
    fullDescription: 'Step into the cockpit of the Apex-9 Interceptor in this neon vertical space shooter. Blast through waves of cybernetic alien invader drones, avoid dense plasma bullet patterns, collect EMP smart bombs and twin cannon power-ups, and take down massive mothership bosses guarding deep hyperspace sectors.',
    rating: 4.9,
    ratingCount: 1740,
    plays: 38700,
    featured: false,
    isPopular: true,
    isNew: false,
    releaseDate: '2026-10-24',
    developer: 'Vortex Interactive',
    gameType: 'iframe',
    gameUrl: '/games/neon-space-defender/index.html',
    aspectRatio: '16/9',
    highScoreKey: 'nsd_highscore',
    tags: ['Space', 'Shooter', 'Bullet Hell', 'Sci-Fi', 'Boss Battles'],
    controls: [
      { key: 'Arrow Keys / WASD', action: 'Steer Interceptor' },
      { key: 'Spacebar / J', action: 'Fire Primary Cannons' },
      { key: 'B / K', action: 'Deploy EMP Smart Bomb' },
      { key: 'P', action: 'Pause Game' }
    ]
  },
  {
    id: 'quantum-memory',
    title: 'Quantum Memory Matrix',
    slug: 'quantum-memory',
    category: 'puzzle',
    categoryName: 'Puzzle & Matrix',
    thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80',
    banner: 'https://images.unsplash.com/photo-1544256718-3bcf237f3974?auto=format&fit=crop&w=1600&q=80',
    shortDescription: 'Cyberpunk memory encryption terminal puzzle. Memorize and hack quantum neural nodes under strict countdown limits.',
    fullDescription: 'Infiltrate the Central Quantum Mainframe by bypassing multi-tiered neural encryption grids. Memorize rapidly flashing neon data nodes, match quantum signature pairs, and execute clean sequence breaches before ICE countermeasures trace your terminal. Features progressive grid scales from 4x4 to 6x6, combo streaks, and cerebral synth soundscapes.',
    rating: 4.7,
    ratingCount: 960,
    plays: 21500,
    featured: false,
    isPopular: false,
    isNew: true,
    releaseDate: '2026-11-07',
    developer: 'HackerCore Software',
    gameType: 'iframe',
    gameUrl: '/games/quantum-memory/index.html',
    aspectRatio: '16/9',
    highScoreKey: 'qmm_highscore',
    tags: ['Puzzle', 'Hacking', 'Memory', 'Mind Game', 'Matrix'],
    controls: [
      { key: 'Mouse Click / Touch', action: 'Select Node / Reveal Data' },
      { key: 'R', action: 'Restart Hack Attempt' }
    ]
  },
  {
    id: 'neon-racing',
    title: 'Neon Street Racing',
    slug: 'neon-racing',
    category: 'racing',
    categoryName: 'Racing & Speed',
    thumbnail: '/thumbnails/neon-racing.png',
    banner: 'https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1600&q=80',
    shortDescription: 'High-speed arcade street racing through futuristic neon city highways. Drive supercars, drift around traffic, collect coins, and nitro boost against AI opponents.',
    fullDescription: 'Neon Street Racing delivers a high-octane 3D arcade driving experience built with Three.js. Pilot customizable futuristic supercars through multi-lane neon highways at night. Weave through civilian traffic, leap off glowing ramps, trigger rocket nitro boosts, and battle against aggressive AI rival racers. Features 3 distinct game modes (Quick Race, Time Trial, Endless Highway), 5 unlockable supercars in the Cyber Garage, performance upgrades, and procedural Web Audio engine sounds.',
    rating: 4.9,
    ratingCount: 1450,
    plays: 32400,
    featured: false,
    isPopular: true,
    isNew: true,
    published: true,
    releaseDate: '2026-11-08',
    developer: 'Arcade Zone Studios',
    gameType: 'iframe',
    gameUrl: '/games/neon-racing/index.html',
    gamePath: '/games/neon-racing/index.html',
    aspectRatio: '16/9',
    highScoreKey: 'nsr_highscore',
    tags: ['Racing', '3D', 'Three.js', 'Supercars', 'Drift', 'Nitro', 'Cyberpunk'],
    controls: [
      { key: 'W / ↑', action: 'Accelerate / Gas' },
      { key: 'S / ↓', action: 'Brake / Reverse' },
      { key: 'A / D or ← / →', action: 'Steer Left / Right' },
      { key: 'Shift', action: 'Nitro Boost' },
      { key: 'Spacebar', action: 'Handbrake / Drift' },
      { key: 'Esc / P', action: 'Pause Race' },
      { key: 'Touch Buttons', action: 'Mobile Steering, Gas, Brake & Nitro' }
    ]
  }
];

