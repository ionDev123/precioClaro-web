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
        primary: '#8B5CF6',
        'primary-dark': '#6D28D9',
        'primary-light': '#A78BFA',
        secondary: '#06B6D4',
        
        dark: {
          bg: '#0F0B1F',
          card: '#1A1429',
          surface: '#241B3A',
          border: '#3D2E5C',
          hover: '#2D2247',
        },
        
        text: {
          primary: '#F5F3FF',
          secondary: '#A78BFA',
          muted: '#7C6BA8',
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
        'card': '0 4px 6px -1px rgba(139, 92, 246, 0.1)',
        'card-hover': '0 10px 15px -3px rgba(139, 92, 246, 0.2)',
      },
    },
  },
  plugins: [],
}