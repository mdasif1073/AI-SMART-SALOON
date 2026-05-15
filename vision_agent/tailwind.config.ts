import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        mirror: {
          black: "#050506",
          charcoal: "#111116",
          panel: "rgba(24, 24, 32, 0.58)",
          line: "rgba(255, 255, 255, 0.12)"
        },
        neon: {
          rose: "#f6a6b8",
          gold: "#d8a46c",
          violet: "#9e7bff",
          cyan: "#61f3ff"
        }
      },
      boxShadow: {
        glow: "0 0 34px rgba(246, 166, 184, 0.25), inset 0 1px 0 rgba(255,255,255,0.12)",
        cyan: "0 0 26px rgba(97, 243, 255, 0.22)",
        violet: "0 0 32px rgba(158, 123, 255, 0.24)"
      },
      fontFamily: {
        display: ["Georgia", "Times New Roman", "serif"]
      },
      backgroundImage: {
        "salon-radial":
          "radial-gradient(circle at top left, rgba(246,166,184,.20), transparent 30%), radial-gradient(circle at 80% 15%, rgba(97,243,255,.14), transparent 26%), radial-gradient(circle at 60% 90%, rgba(158,123,255,.16), transparent 34%)"
      }
    }
  },
  plugins: []
};

export default config;
