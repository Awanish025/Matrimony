/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        maroon: {
          50: '#FDF2F4',
          100: '#FAE5E9',
          200: '#F4CBD4',
          300: '#E9A3B3',
          400: '#D96B85',
          500: '#BA3B5A',
          600: '#9B2442',
          700: '#7D1934',
          800: '#6B1D2F',
          900: '#4A101E',
          950: '#2E0811',
        },
        gold: {
          50: '#FCF9EE',
          100: '#F7EED3',
          200: '#EEDBA5',
          300: '#E3C06E',
          400: '#D6A643',
          500: '#C99A3B',
          600: '#A97A24',
          700: '#875D1D',
          800: '#6E4B1D',
          900: '#5C3E1C',
        },
        cream: {
          50: '#FFFDF9',
          100: '#FAF6F0',
          200: '#F3EBDD',
          300: '#E8DAC4',
          400: '#D7C2A2',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px -6px rgba(74, 16, 30, 0.08)',
        'card-hover': '0 18px 40px -10px rgba(74, 16, 30, 0.16)',
        gold: '0 8px 24px -4px rgba(201, 154, 59, 0.28)',
      },
      animation: {
        'fade-up': 'fadeUp 0.6s ease-out forwards',
        shimmer: 'shimmer 1.8s infinite linear',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
