/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#080710',
        card: '#12111a',
        border: '#1f1e29',
        muted: '#8a8f98',
        foreground: '#f7f8f8',
        brand: {
          DEFAULT: '#5e6ad2',
          hover: '#4d5bce',
          light: '#a5b4fc',
          muted: '#2c2f4d',
        },
        sidebar: '#0d0c14',
        accent: '#181724',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
