/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      spacing: {
        18: '4.5rem',
      },
      colors: {
        primary: {
          DEFAULT: '#2FBC8E',
          50: '#E9F7F0',
          100: '#D3EFE1',
          200: '#A7DFC3',
          300: '#6FCBA3',
          400: '#2FBC8E',
          500: '#249E76',
          600: '#1D8262',
          700: '#176A50',
          800: '#145C42',
          900: '#0F3F2F',
        },
        dark: {
          DEFAULT: '#1D2923',
          800: '#2A3A31',
          900: '#1D2923',
          950: '#141B17',
        },
        surface: '#F7FAF8',
        accent: '#C9A961',
      },
      fontFamily: {
        display: ['"Sora"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['"Inter"', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'ken-burns': {
          '0%': { transform: 'scale(1)' },
          '100%': { transform: 'scale(1.08)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.7s ease-out both',
        'fade-in': 'fade-in 0.5s ease-out both',
        'ken-burns': 'ken-burns 8s ease-out both',
        float: 'float 3s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
