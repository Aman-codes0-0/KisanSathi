export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        kisan: {
          green:           '#2E7D32',
          'green-light':   '#4CAF50',
          'green-dark':    '#1B5E20',
          gold:            '#F9A825',
          orange:          '#E65100',
          mitti:           '#FFF8E7',
          sand:            '#E0D7C6',
        },
      },
      fontFamily: {
        devanagari: ['"Noto Sans Devanagari"', 'sans-serif'],
      },
      animation: {
        'ping-slow': 'ping 2s cubic-bezier(0, 0, 0.2, 1) infinite',
      }
    },
  },
  plugins: [],
}
