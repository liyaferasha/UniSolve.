/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        unisolve: {
          bg: '#E8F3FC',        // Outer background
          workspace: '#FFFFFF', // Main dashboard surface
          sidebar: '#171717',   // Dark charcoal sidebar
          primary: '#171717',   // Primary text
          secondary: '#777777', // Secondary text
          blue: '#DCEBFA',      // Light pastel blue
          lavender: '#E9E1F4',  // Light pastel lavender
          mint: '#D8EBDD',      // Light pastel mint green
          yellow: '#F5EFD8',    // Light pastel yellow
          lightGrey: '#F5F6F8', // Subtle card grey
          accent: '#8CB8E8',    // Primary blue accent
          success: '#78B99B',   // Soft success green
          warning: '#D8AE68',   // Soft warning amber
          error: '#D9828B',     // Soft error rose
        }
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        heading: ['"Plus Jakarta Sans"', 'Inter', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '16px',
        '3xl': '24px',
        '4xl': '32px',
      },
      boxShadow: {
        'subtle': '0 2px 8px -2px rgba(0, 0, 0, 0.04)',
        'card': '0 10px 30px -4px rgba(0, 0, 0, 0.04)',
        'workspace': '0 25px 60px -15px rgba(100, 145, 190, 0.16)',
        'sidebar': '0 12px 36px -6px rgba(0, 0, 0, 0.25)',
      }
    },
  },
  plugins: [],
}
