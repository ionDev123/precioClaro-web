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
        primary: '#16745E',
        'primary-dark': '#105D4B',
        'primary-light': '#2B9277',
        secondary: '#D68A27',
        surface: '#F5F8F6',
        border: '#DCE7E2',
        
        dark: {
          bg: '#F3F6F4',
          card: '#FFFFFF',
          surface: '#F5F8F6',
          border: '#DCE7E2',
          hover: '#EAF2EE',
        },
        
        text: {
          primary: '#19332C',
          secondary: '#526760',
          muted: '#7B8D86',
        },
        
        alert: {
          green: '#10B981',
          yellow: '#F59E0B',
          red: '#EF4444',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'card': '0 2px 8px rgba(25, 51, 44, 0.06)',
        'card-hover': '0 10px 24px rgba(25, 51, 44, 0.12)',
      },
    },
  },
  plugins: [],
}