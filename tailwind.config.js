/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx,ts,tsx}',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Base
        bg:      '#0e0e0f',
        bg2:     '#161618',
        bg3:     '#1e1e21',
        surface: '#161618',
        border:  '#ffffff12',
        border2: '#ffffff1f',
        // Text
        text:    '#f0ede8',
        text2:   '#888785',
        text3:   '#555452',
        muted:   '#888785',
        // Accent
        accent:  '#c8a96e',
        // Pillars
        corpo:        '#5cb87a',
        mente:        '#5c8fe0',
        portafoglio:  '#c8a96e',
        anima:        '#a87fc9',
        boss:         '#e05c5c',
        // Stats (kept for existing components)
        power:    '#ef4444',
        intel:    '#3b82f6',
        wealth:   '#eab308',
        peace:    '#22c55e',
        dopamine: '#ff3cac',
        focus:    '#8b5cf6',
        danger:   '#f97316',
        bravery:  '#06b6d4',
      },
    },
  },
  plugins: [],
};
