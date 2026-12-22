/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        page: "#edefee",
        card: "#f9faf9",
        raised: "#e3e6e4",
        ink: { DEFAULT: "#121615", 2: "#46504c", 3: "#5c6662" },
        sheet: { DEFAULT: "#121615", raised: "#1c2220", ink: "#e6eae8", 2: "#a3ada9", 3: "#7f8a85" },
        // Risk scale: red, orange, yellow, green. Always shown with a word too.
        critical: "#c8321a",
        high: "#e5822a",
        medium: "#ecbc1c",
        low: "#f0d878",
        clear: "#2c8a52",
      },
      fontFamily: {
        sans: ['"Schibsted Grotesk Variable"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono Variable"', "ui-monospace", "monospace"],
      },
      transitionTimingFunction: { out: "cubic-bezier(0.22, 1, 0.36, 1)" },
    },
  },
  plugins: [],
};
