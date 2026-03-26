/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{ts,tsx,js,jsx}',
    './components/**/*.{ts,tsx,js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        ink: '#141210',
        paper: '#f4f1eb',
        muted: 'var(--muted)',
        accent: {
          DEFAULT: 'var(--accent)',
          dim: 'var(--accent-dim)',
        },
      },
      fontFamily: {
        sans: ['var(--font-sans)', 'ui-sans-serif', 'system-ui'],
        display: ['var(--font-display)', 'Georgia', 'serif'],
      },
      boxShadow: {
        lift: '0 4px 24px rgba(20, 18, 16, 0.06), 0 1px 2px rgba(20, 18, 16, 0.04)',
        card: '0 24px 64px rgba(20, 18, 16, 0.08)',
      },
      borderRadius: {
        '4xl': '2rem',
      },
      transitionDuration: {
        250: '250ms',
      },
    },
  },
  plugins: [],
};
