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
        'seat-available': '#10b981',
        'seat-reserved': '#f59e0b',
        'seat-sold': '#ef4444',
        'seat-held': '#6366f1',
        'seat-selected': '#3b82f6',
      },
    },
  },
  plugins: [],
}

