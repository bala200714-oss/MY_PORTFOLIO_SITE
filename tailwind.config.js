/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ivory: {
          50: '#FCFBF8',
          100: '#F7F4EE',
          200: '#EFEAE0',
          300: '#E2DACD',
        },
        ink: {
          900: '#171513',
          700: '#3D3731',
          500: '#6E655B',
          300: '#9F958A',
        },
        accent: {
          orange: '#F15A24',
          'orange-deep': '#D94613',
          'orange-soft': '#FF8657',
          amber: '#FFB385',
        },
        brass: '#C18B3C',
      },
      fontFamily: {
        display: ['"Anton"', 'system-ui', 'sans-serif'],
        editorial: ['"Instrument Serif"', 'Georgia', 'serif'],
        sans: ['"Space Grotesk"', '"DM Sans"', 'system-ui', 'sans-serif'],
        body: ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono: ['"DM Mono"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glass: '0 24px 60px -24px rgba(23, 21, 19, 0.14), inset 0 1px 0 rgba(255, 255, 255, 0.72)',
        elevated: '0 32px 90px -28px rgba(23, 21, 19, 0.22)',
      },
      backdropBlur: {
        architectural: '18px',
      },
    },
  },
  plugins: [],
};
