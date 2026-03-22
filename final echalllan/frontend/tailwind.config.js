/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "Poppins", "sans-serif"],
      },
      colors: {
        primary: "#2563eb", // blue-600
        secondary: "#64748b", // slate-500
        accent: "#fbbf24", // amber-400
        background: "#f9fafb", // gray-50
      },
      boxShadow: {
        soft: "0 4px 14px rgba(0, 0, 0, 0.1)",
      },
    },
  },
  plugins: [],
};
