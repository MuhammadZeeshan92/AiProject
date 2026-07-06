/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        soft: '0 14px 30px rgba(15, 23, 42, 0.08)',
        card: '0 10px 24px rgba(15, 23, 42, 0.06)',
      },
      colors: {
        brand: {
          50: '#eef4ff',
          100: '#dce8ff',
          200: '#b8cfff',
          300: '#8baefc',
          400: '#5f84f3',
          500: '#355ce5',
          600: '#2f4fd1',
          700: '#2740ad',
          800: '#21378b',
          900: '#1d316f',
        },
        surface: '#f5f7ff',
        panel: '#ffffff',
        border: '#dfe4f5',
        ink: '#0f172a',
        muted: '#5b6477',
      },
    },
  },
  plugins: [],
}
