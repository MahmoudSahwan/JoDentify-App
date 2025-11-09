/** @type {import('tailwindcss').Config} */
const colors = require('tailwindcss/colors')

module.exports = {
  content: [
    "./src/**/*.{html,ts}",
  ],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: colors.cyan, 
        slate: colors.slate,
      },
      boxShadow: {
        // ظلال Claymorphism قوية (للكروت)
        'clay-light': '8px 8px 16px rgba(0, 0, 0, 0.1), -8px -8px 16px rgba(255, 255, 255, 0.5)',
        'clay-dark': '8px 8px 16px rgba(0, 0, 0, 0.4), -8px -8px 16px rgba(0, 0, 0, 0.1)',
        // ظلال Sidebar مبهرة
        'unique-sidebar': '15px 0px 20px -5px rgba(0, 0, 0, 0.1)' 
      }
    },
  },
  plugins: [],
}