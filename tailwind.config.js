/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        // Shared dashboard colors for panels, backgrounds and outlines.
        surface: '#111827',       // app background
        'surface-card': '#1F2937', // card background
        'surface-border': '#374151' // borders
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.3), 0 8px 24px rgba(0,0,0,0.25)'
      }
    }
  },
  plugins: []
};
