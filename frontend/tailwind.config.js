/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        fm: {
          bg: "#050814",
          panel: "#0a1220",
          cyan: "#00d4ff",
          blue: "#3b82f6",
          purple: "#8b5cf6",
          green: "#22c55e",
          muted: "#94a3b8"
        }
      },
      boxShadow: {
        neon: "0 0 22px rgba(0, 212, 255, 0.22)",
        purple: "0 0 26px rgba(139, 92, 246, 0.28)"
      }
    }
  },
  plugins: []
};
