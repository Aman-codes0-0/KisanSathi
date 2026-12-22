export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        kisan: {
          green: '#2E7D32',
          'green-light': '#4CAF50',
          'green-dark': '#1B5E20',
          gold: '#F9A825',
          orange: '#E65100',
          mitti: '#FFF8E7',
          sand: '#E0D7C6',
        },
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        devanagari: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

