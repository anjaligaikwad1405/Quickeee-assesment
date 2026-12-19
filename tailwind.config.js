/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        beige: '#F4EFE3',
        forest: '#294333',
        sage: '#A4A77D',
        coffee: '#69452F',
        latte: '#E0C8A6',
      },
    },
  },
  plugins: [],
}
