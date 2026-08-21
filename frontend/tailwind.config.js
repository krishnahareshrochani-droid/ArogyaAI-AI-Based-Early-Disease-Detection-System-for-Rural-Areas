/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { 50:'#ecfeff', 100:'#cffafe', 500:'#06b6d4', 600:'#0891b2', 700:'#0e7490', 800:'#155e75', 900:'#164e63' },
        saffron: '#FF9933',
        rural: { green: '#2E7D32', light: '#E8F5E9' }
      },
      fontFamily: { sans: ['Inter','Noto Sans Devanagari','system-ui','sans-serif'] }
    }
  },
  plugins: []
}
