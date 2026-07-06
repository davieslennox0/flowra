/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: "#0A0F1E",
        indigo: "#6366F1",
        usdc: "#2775CA",
        mint: "#10B981",
        amber: "#F59E0B",
        offwhite: "#F8FAFC",
      },
      borderRadius: {
        card: "16px",
        button: "12px",
        sheet: "24px",
      },
    },
  },
  plugins: [],
};
