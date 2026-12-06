/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ivory: '#FAF8F5',
        stonewarm: '#F2EDE4',
        ink: '#1A1917',
        muted: '#6B655D',
        forest: '#2C4A3E',
        ambercraft: '#B47B44',
        hairline: '#E5DFD5',
      },
    },
  },
  plugins: [],
};
