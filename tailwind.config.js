/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './app/**/*.{js,jsx}',
    './components/**/*.{js,jsx}',
  ],
  theme: {
    extend: {
      colors: {
        'csu-green': '#1E4D2B',
        'csu-gold': '#C8C372',
        'aggie-orange': '#D9782D',
        'danger': '#C0392B',
        'bg-warm': '#F5F3EE',
        'text-primary': '#1A1A18',
        'text-muted': '#59595B',
      },
      fontFamily: {
        sans: ['Poppins', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        app: '430px',
      },
    },
  },
  plugins: [],
};
