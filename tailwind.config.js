/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
    "./components/**/*.{js,ts,jsx,tsx}",
    "./App.tsx",
  ],
  theme: {
    extend: {
      colors: {
        'primary': '#0F172A',
        'secondary': '#6EE7B7',
        'accent': '#A3E635',
        'background': '#020617',
        'card-background': '#0B1220',
        'text-white': '#F8FAFC',
        'text-muted': '#94A3B8',
      }
    },
  },
  plugins: [],
}
