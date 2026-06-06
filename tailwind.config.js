/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#f0f5fb',
          100: '#d9e5f2',
          200: '#b3cce5',
          300: '#8cb3d8',
          400: '#5e8fc7',
          500: '#1e3a5f',
          600: '#1a3353',
          700: '#152a45',
          800: '#102136',
          900: '#0a1825',
        },
        accent: {
          50: '#fff3ec',
          100: '#ffe0ce',
          200: '#ffb99a',
          300: '#ff9666',
          400: '#ff7b42',
          500: '#ff6b35',
          600: '#e85a25',
          700: '#c2471b',
          800: '#9a3714',
          900: '#742a0f',
        },
        success: '#10b981',
        danger: '#f43f5e',
        warning: '#f59e0b',
        gold: '#d97706',
        ivory: '#fafaf9',
        ink: '#1c1917',
        slate2: '#64748b',
      },
      fontFamily: {
        serif: ['"Noto Serif SC"', 'Georgia', 'serif'],
        sans: ['"Noto Sans SC"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out',
        'slide-up': 'slideUp 0.5s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-10px)' },
        },
      },
      boxShadow: {
        'soft': '0 4px 24px -8px rgba(30, 58, 95, 0.15)',
        'card': '0 8px 32px -12px rgba(30, 58, 95, 0.2)',
        'glow': '0 0 40px rgba(255, 107, 53, 0.25)',
      },
    },
  },
  plugins: [],
};
