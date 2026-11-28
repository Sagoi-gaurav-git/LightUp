// Brand tokens live here so every component shares one palette (black + gold, from the official logo).
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--color-bg) / <alpha-value>)', surface: 'rgb(var(--color-surface) / <alpha-value>)',
        accent: 'rgb(var(--color-accent) / <alpha-value>)', onaccent: '#080808',
        gold: { DEFAULT: '#FFD21F', deep: '#E5A900', glow: '#FFCA45', soft: '#FFF2B0' },
        good: 'rgb(var(--color-good) / <alpha-value>)', warn: 'rgb(var(--color-warn) / <alpha-value>)', hazard: 'rgb(var(--color-hazard) / <alpha-value>)',
        ink: 'rgb(var(--color-ink) / <alpha-value>)', muted: 'rgb(var(--color-muted) / <alpha-value>)',
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', 'sans-serif'],
        display: ['Archivo', 'Geist', 'system-ui', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'monospace'],
      },
      transitionTimingFunction: { lux: 'cubic-bezier(0.23, 1, 0.32, 1)' },
    },
  },
  plugins: [],
};
