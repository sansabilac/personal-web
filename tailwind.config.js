/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "sans-serif"],
      },
      colors: {
        brandRed: "#C82828",
        brandBlack: "#050505",
        brandOffWhite: "#F4F4F4",
      },
    },
  },
  plugins: [],
};