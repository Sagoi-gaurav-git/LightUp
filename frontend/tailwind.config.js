// Brand tokens live here so every component shares one palette.
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg: 'rgb(var(--color-bg) / <alpha-value>)', surface: 'rgb(var(--color-surface) / <alpha-value>)', accent: '#6366F1',
        good: '#059669', warn: '#D97706', hazard: '#DC2626',
        ink: 'rgb(var(--color-ink) / <alpha-value>)', muted: 'rgb(var(--color-muted) / <alpha-value>)',
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
