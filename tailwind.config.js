/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#09090b",
        foreground: "#fafafa",
        muted: {
          DEFAULT: "#27272a",
          foreground: "#a1a1aa",
        },
        border: {
          DEFAULT: "rgba(255, 255, 255, 0.10)",
          subtle: "rgba(255, 255, 255, 0.07)",
          strong: "rgba(255, 255, 255, 0.22)",
        },
        card: {
          DEFAULT: "#111114",
          hover: "#16161a",
          foreground: "#fafafa",
        },
        primary: {
          DEFAULT: "#ffffff",
          foreground: "#09090b",
        },
        accent: {
          DEFAULT: "#38bdf8",
          purple: "#a855f7",
          emerald: "#10b981",
        },
      },
      fontFamily: {
        archivo: [
          "var(--font-archivo-black)",
          "Arial Black",
          "Impact",
          "sans-serif",
        ],
        sans: [
          "var(--font-jakarta)",
          "-apple-system",
          "BlinkMacSystemFont",
          "San Francisco",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "sans-serif",
        ],
        mono: [
          "var(--font-jetbrains-mono)",
          "SF Mono",
          "ui-monospace",
          "Menlo",
          "Monaco",
          "Consolas",
          "monospace",
        ],
      },
      boxShadow: {
        glow: "0 0 40px -10px rgba(255, 255, 255, 0.08)",
        "card-subtle": "0 1px 2px 0 rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.08)",
        "card-hover": "0 12px 32px rgba(0, 0, 0, 0.65), 0 0 0 1px rgba(255, 255, 255, 0.18)",
      },
    },
  },
  plugins: [],
};
