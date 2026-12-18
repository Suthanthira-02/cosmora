/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Archivo', 'Inter', 'ui-sans-serif', 'sans-serif'],
      },
      colors: { ink: '#111111', mist: '#f4f4f2', accent: '#0f766e' },
      maxWidth: { page: '1360px' },
    },
  },
  plugins: [],
};
