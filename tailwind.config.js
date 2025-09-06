/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
      colors: {
        bg: '#f6f7fb',
        card: '#eef2f7',
        accent: '#9fbcd4'
      },
      borderRadius: {
        'xl': '12px',
        '2xl': '18px'
      },
      boxShadow: {
        'neumorphism': '6px 6px 12px #d1d9e6, -6px -6px 12px #ffffff',
        'neumorphism-inset': 'inset 4px 4px 8px #d1d9e6, inset -4px -4px 8px #ffffff',
      }
    }
  },
  plugins: []
}
