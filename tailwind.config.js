/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        // Solo para el skin acuarela mobile (ver CardThemeContext) — desktop sigue con la fuente
        // del sistema, estas familias solo cargan de verdad en mobile.html.
        display: ['"Cinzel"', "serif"],
        parchment: ['"Cormorant Garamond"', "serif"],
      },
    },
  },
  plugins: [],
};
