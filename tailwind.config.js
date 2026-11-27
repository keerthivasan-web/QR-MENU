/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        forest: {
          50: '#F0F5F3',
          100: '#DDE9E4',
          200: '#B9D3C8',
          300: '#8EB6A5',
          400: '#5F9580',
          500: '#3D7762',
          600: '#2E5F4E',
          700: '#224B3D',
          800: '#173D32', // Primary Deep Forest Green
          900: '#0E2821',
          950: '#071612',
        },
        cream: {
          50: '#FFFFFF',
          100: '#FDFBF7',
          200: '#FAF7F0', // Primary Warm Cream
          300: '#F4EFE3',
          400: '#ECE2CE',
          500: '#DFCFB1',
        },
        olive: {
          DEFAULT: '#87966B',
          light: '#A3B089',
          dark: '#68754F',
        },
        gold: {
          DEFAULT: '#C5A46D',
          light: '#E0C596',
          dark: '#A68449',
        },
        charcoal: {
          DEFAULT: '#242424',
          light: '#3A3A3A',
          dark: '#141414',
        }
      },
      fontFamily: {
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        display: ['"Cinzel"', '"Playfair Display"', 'Georgia', 'serif'],
        tamil: ['"Noto Sans Tamil"', '"Mukta Malar"', 'sans-serif'],
        hindi: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'fade-in': 'fadeIn 0.3s ease-out forwards',
        'slide-up': 'slideUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(16px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        }
      }
    },
  },
  plugins: [],
}
