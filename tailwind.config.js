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
        primary: '#7046A6',
        'primary-dark': '#573883',
        'primary-light': '#9273BF',
        secondary: '#C08B4E',
        surface: '#F3EFF8',
        border: '#E5DDEC',
        
        dark: {
          bg: '#F7F5FA',
          card: '#FFFFFF',
          surface: '#F3EFF8',
          border: '#E5DDEC',
          hover: '#F0EAF6',
        },
        
        text: {
          primary: '#2D2638',
          secondary: '#5E536A',
          muted: '#81758E',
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
        'card': '0 2px 8px rgba(58, 38, 78, 0.06)',
        'card-hover': '0 10px 24px rgba(58, 38, 78, 0.12)',
      },
    },
  },
  plugins: [],
}