/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          dark: '#070415',
          darker: '#04020c',
          navy: '#0c0724',
          card: 'rgba(16, 10, 42, 0.75)',
          panel: 'rgba(21, 13, 56, 0.65)',
          border: 'rgba(0, 243, 255, 0.2)',
          borderGlow: 'rgba(255, 0, 127, 0.4)',
        },
        neon: {
          cyan: '#00f3ff',
          pink: '#ff007f',
          purple: '#9d00ff',
          green: '#00ff66',
          yellow: '#ffe600',
        }
      },
      fontFamily: {
        orbitron: ['Orbitron', 'sans-serif'],
        rajdhani: ['Rajdhani', 'sans-serif'],
      },
      boxShadow: {
        'neon-cyan': '0 0 20px rgba(0, 243, 255, 0.45)',
        'neon-pink': '0 0 20px rgba(255, 0, 127, 0.45)',
        'neon-purple': '0 0 25px rgba(157, 0, 255, 0.5)',
        'neon-green': '0 0 20px rgba(0, 255, 102, 0.45)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.6), inset 0 0 16px rgba(0, 243, 255, 0.08)',
      },
      animation: {
        'pulse-glow': 'pulseGlow 2.5s infinite alternate ease-in-out',
        'float': 'float 3.5s ease-in-out infinite',
        'scanline': 'scanline 8s linear infinite',
      },
      keyframes: {
        pulseGlow: {
          '0%': { boxShadow: '0 0 15px rgba(0, 243, 255, 0.3)' },
          '100%': { boxShadow: '0 0 30px rgba(255, 0, 127, 0.6), 0 0 10px rgba(0, 243, 255, 0.4)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(1000%)' }
        }
      }
    },
  },
  plugins: [],
}

