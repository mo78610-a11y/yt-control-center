import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Space Grotesk", "system-ui", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
      colors: {
        void: "#06060C",
        surface: "#0C0C18",
        "surface-2": "#12122A",
        "surface-3": "#1A1A3E",
        cyan: {
          DEFAULT: "#00E5FF",
          dim: "rgba(0,229,255,0.15)",
          glow: "rgba(0,229,255,0.08)",
        },
        amber: {
          DEFAULT: "#FFB800",
          dim: "rgba(255,184,0,0.15)",
        },
        emerald: {
          DEFAULT: "#00FF88",
          dim: "rgba(0,255,136,0.15)",
        },
        crimson: {
          DEFAULT: "#FF3B3B",
          dim: "rgba(255,59,59,0.15)",
        },
        slate: {
          400: "#8892B0",
          500: "#64708D",
          600: "#4A5568",
          700: "#2D3748",
          800: "#1A202C",
        },
      },
      boxShadow: {
        "glow-cyan": "0 0 20px rgba(0,229,255,0.15), 0 0 60px rgba(0,229,255,0.05)",
        "glow-cyan-strong": "0 0 20px rgba(0,229,255,0.3), 0 0 60px rgba(0,229,255,0.1)",
        "glow-emerald": "0 0 15px rgba(0,255,136,0.2)",
        "glow-amber": "0 0 15px rgba(255,184,0,0.2)",
        "glow-crimson": "0 0 15px rgba(255,59,59,0.2)",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(0,255,136,0.4)" },
          "50%": { boxShadow: "0 0 0 6px rgba(0,255,136,0)" },
        },
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "slide-in": {
          from: { opacity: "0", transform: "translateX(-16px)" },
          to: { opacity: "1", transform: "translateX(0)" },
        },
        scanline: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
      animation: {
        "pulse-dot": "pulse-dot 2s ease-in-out infinite",
        "fade-up": "fade-up 0.5s ease-out forwards",
        "slide-in": "slide-in 0.4s ease-out forwards",
        scanline: "scanline 8s linear infinite",
      },
    },
  },
  plugins: [],
};

export default config;
