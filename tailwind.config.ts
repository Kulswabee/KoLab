import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "var(--bg)",
        surface: "var(--surface)",
        "surface-2": "var(--surface-2)",
        border: "var(--border)",
        text: "var(--text)",
        "text-muted": "var(--text-muted)",
        accent: "var(--accent)",
        "accent-soft": "var(--accent-soft)",
        success: "var(--success)",
        warning: "var(--warning)",
        danger: "var(--danger)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "Georgia", "serif"],
      },
      borderRadius: {
        card: "16px",
        soft: "12px",
      },
      boxShadow: {
        soft: "0 8px 24px rgba(0,0,0,0.18)",
        lift: "0 12px 28px rgba(0,0,0,0.30)",
      },
      keyframes: {
        rise: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to: { opacity: "1", transform: "none" },
        },
        pop: {
          from: { opacity: "0", transform: "scale(0.94) translateY(10px)" },
          to: { opacity: "1", transform: "none" },
        },
        fade: { from: { opacity: "0" }, to: { opacity: "1" } },
        bob: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-10px)" },
        },
        petals: { to: { transform: "rotate(360deg)" } },
        pulseAccent: {
          "0%": { boxShadow: "0 0 0 0 rgba(145,178,221,0.55)" },
          "100%": { boxShadow: "0 0 0 12px rgba(145,178,221,0)" },
        },
        pulseWarning: {
          "0%": { boxShadow: "0 0 0 0 rgba(230,194,122,0.55)" },
          "100%": { boxShadow: "0 0 0 12px rgba(230,194,122,0)" },
        },
      },
      animation: {
        rise: "rise 0.5s cubic-bezier(0.2,0.7,0.2,1) both",
        pop: "pop 0.3s cubic-bezier(0.2,0.8,0.2,1) both",
        fade: "fade 0.2s ease both",
        bob: "bob 6s ease-in-out infinite",
        petals: "petals 40s linear infinite",
        "pulse-accent": "pulseAccent 1.8s ease-out infinite",
        "pulse-warning": "pulseWarning 1.8s ease-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
