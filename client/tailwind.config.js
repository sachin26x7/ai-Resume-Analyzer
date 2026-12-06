/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        canvas: 'var(--bg-main)',
        surface: 'var(--bg-surface)',
        card: 'var(--bg-card)',
        elevated: 'var(--bg-elevated)',
        field: 'var(--bg-input)',
        line: 'var(--border-color)',
        'line-hover': 'var(--border-hover)',
        ink: 'var(--text-primary)',
        'ink-secondary': 'var(--text-secondary)',
        'ink-muted': 'var(--text-muted)',
        accent: {
          DEFAULT: 'var(--brand-primary)',
          hover: 'var(--brand-hover)',
          ink: 'var(--brand-ink)',
          soft: 'var(--brand-soft)',
          border: 'var(--brand-border)',
        },
        tone: {
          'success-text': 'var(--status-success-text)',
          'success-bg': 'var(--status-success-bg)',
          'success-border': 'var(--status-success-border)',
          'warning-text': 'var(--status-warning-text)',
          'warning-bg': 'var(--status-warning-bg)',
          'warning-border': 'var(--status-warning-border)',
          'error-text': 'var(--status-error-text)',
          'error-bg': 'var(--status-error-bg)',
          'error-border': 'var(--status-error-border)',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'ui-monospace', 'monospace'],
      },
      fontWeight: {
        bold: '600',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        fadeIn: 'fadeIn 200ms ease-out',
      },
    },
  },
  plugins: [],
};
