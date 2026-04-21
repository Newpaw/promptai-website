import type { Config } from "tailwindcss";
import typography from "@tailwindcss/typography";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./content/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        graphite: {
          950: "#050607",
          900: "#0a0d10",
          850: "#0f1418",
          800: "#151b21",
          700: "#25313a"
        },
        signal: {
          cyan: "#52e0d9",
          amber: "#ffb86b",
          green: "#7ee787"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Inter", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "Inter", "system-ui", "sans-serif"]
      },
      boxShadow: {
        glow: "0 0 80px rgba(82, 224, 217, 0.18)",
        card: "0 24px 80px rgba(0, 0, 0, 0.28)"
      }
    }
  },
  plugins: [typography]
};

export default config;
