/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          burgundy: '#48152F',
          wine: '#641B45',
          plum: '#32152D',
          mustard: '#D2A62E',
          gold: '#E6BD48',
          orange: '#C96735',
          olive: '#454516',
          mutedOlive: '#68612B',
          darkBrown: '#38241F',
          cream: '#F5E8CF',
          nearBlack: '#171316',
          creamBg: '#FAF5EC',
          creamLight: '#FCF9F3',
          borderSubtle: '#E8DCC4',
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
        serif: ['Playfair Display', 'Georgia', 'serif'],
      },
      boxShadow: {
        'warm': '0 10px 30px -10px rgba(72, 21, 47, 0.15)',
        'warm-lg': '0 20px 40px -15px rgba(72, 21, 47, 0.25)',
        'gold': '0 10px 25px -5px rgba(210, 166, 46, 0.3)',
      }
    },
  },
  plugins: [],
}
