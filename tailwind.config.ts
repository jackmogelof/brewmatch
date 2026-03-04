import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0A0F1E',
          50: '#1a2340',
          100: '#141929',
          200: '#0d1424',
          900: '#0A0F1E',
        },
        cream: {
          DEFAULT: '#F5F0E8',
          50: '#faf8f4',
          100: '#F5F0E8',
          200: '#ede4d0',
          300: '#e0d4b8',
        },
        gold: {
          DEFAULT: '#C9A84C',
          light: '#D4B96A',
          dark: '#A88A35',
          50: '#fdf8ed',
          100: '#f8edcc',
          200: '#f0d999',
          300: '#e5c266',
          400: '#D4B96A',
          500: '#C9A84C',
          600: '#A88A35',
          700: '#8a6e27',
        },
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 12px rgba(10, 15, 30, 0.08)',
        'card-hover': '0 8px 32px rgba(10, 15, 30, 0.16)',
        'gold': '0 0 20px rgba(201, 168, 76, 0.3)',
      },
      animation: {
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-in-right': 'slideInRight 0.35s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { transform: 'translateX(100%)', opacity: '0' },
          '100%': { transform: 'translateX(0)', opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
    },
  },
  plugins: [],
}
export default config
