/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        auraBlue: '#3b82f6',
        auraPurple: '#8b5cf6',
      },
      fontFamily: {
        outfit: ['sans-serif'],
      },
    },
  },
  plugins: [],
}