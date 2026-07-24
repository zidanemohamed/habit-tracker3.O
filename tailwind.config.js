/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Reserved strictly for destructive/danger states (delete, reset, errors).
        crimson: {
          50: "#fff1f2",
          100: "#ffe1e3",
          200: "#ffc7cb",
          300: "#ff9fa6",
          400: "#fc6b76",
          500: "#f13c4d",
          600: "#dc1f34",
          700: "#b91529",
          800: "#8f1424",
          900: "#711523",
        },
        // Primary brand accent — teal/green, used for progress, completions,
        // active states, and primary actions.
        accent: {
          50: "#ecfdf6",
          100: "#d1faec",
          200: "#a4f2da",
          300: "#6de4c3",
          400: "#3ecda9",
          500: "#22b28d",
          600: "#159172",
          700: "#12745c",
          800: "#115c4a",
          900: "#0f4b3e",
        },
        surface: {
          950: "#0a0b0c",
          900: "#101113",
          850: "#151618",
          800: "#1a1c1f",
          700: "#232629",
          600: "#2f3336",
          500: "#40454a",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(0,0,0,0.3), 0 8px 24px -8px rgba(0,0,0,0.5)",
        glow: "0 0 0 1px rgba(34,178,141,0.18), 0 0 24px -4px rgba(34,178,141,0.35)",
      },
      backdropBlur: {
        xs: "2px",
      },
      keyframes: {
        fadeIn: {
          "0%": { opacity: "0", transform: "translateY(4px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        pop: {
          "0%": { transform: "scale(0.9)", opacity: "0.5" },
          "100%": { transform: "scale(1)", opacity: "1" },
        },
      },
      animation: {
        fadeIn: "fadeIn 0.25s ease-out",
        pop: "pop 0.18s ease-out",
      },
    },
  },
  plugins: [],
};
