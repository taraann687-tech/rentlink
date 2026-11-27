import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/app/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    container: {
      center: true,
      padding: { DEFAULT: "1rem", sm: "1.5rem", lg: "2rem" },
      screens: { "2xl": "1280px" },
    },
    extend: {
      colors: {
        brand: {
          DEFAULT: "#145C50",
          50: "#EAF3F1",
          100: "#D3E6E2",
          200: "#A7CDC6",
          300: "#6FA99F",
          400: "#3E8175",
          500: "#1E6A5C",
          600: "#145C50",
          700: "#104A41",
          800: "#103F38",
          900: "#0B2B26",
        },
        gold: {
          DEFAULT: "#F3B84B",
          50: "#FEF8EA",
          100: "#FDEFCC",
          200: "#FBE09A",
          300: "#F6CB67",
          400: "#F3B84B",
          500: "#DB9A21",
          600: "#B47816",
          700: "#8A5A14",
          800: "#5E3D10",
          900: "#3A260B",
        },
        ink: "#17243A",
        canvas: "#F7F9FB",
        line: "#E3E9EF",
        muted: "#64748B",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-jakarta)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.25rem",
      },
      boxShadow: {
        card: "0 1px 2px rgba(23,36,58,0.04), 0 8px 24px -12px rgba(23,36,58,0.12)",
        lift: "0 18px 40px -18px rgba(23,36,58,0.28)",
      },
      keyframes: {
        "fade-up": {
          from: { opacity: "0", transform: "translateY(12px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both",
        "fade-in": "fade-in 0.4s ease-out both",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [tailwindcssAnimate],
};

export default config;
