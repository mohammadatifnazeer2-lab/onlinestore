import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#effaf6', 100: '#d7f2e7', 200: '#b0e4d0', 300: '#7dcdb2', 400: '#48b093',
          500: '#2a9479', 600: '#1c7761', 700: '#185f4e', 800: '#174c40', 900: '#153f36', 950: '#0b231d',
        },
        saffron: { 300: '#f9d27d', 400: '#f6bd4b', 500: '#f0a621', 600: '#d98a0b' },
        paper: '#f7f8f6',
        line: '#e3e7e2',
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'system-ui', 'sans-serif'],
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        pop: { '0%': { opacity: '0', transform: 'translateY(8px) scale(.98)' }, '100%': { opacity: '1', transform: 'none' } },
        slide: { '0%': { transform: 'translateX(100%)' }, '100%': { transform: 'none' } },
      },
      animation: { pop: 'pop .18s ease-out', slide: 'slide .22s ease-out' },
    },
  },
  plugins: [],
};
export default config;
