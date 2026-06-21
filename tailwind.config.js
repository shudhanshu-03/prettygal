/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'pg-pearl': '#FDFDFD',
        'pg-onyx': '#0D0D0D',
        'pg-gold': '#D4AF37',
        'pg-bronze': '#8E7618',
      },
      fontFamily: {
        serif: ['"Bodoni Moda"', 'serif'],
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

