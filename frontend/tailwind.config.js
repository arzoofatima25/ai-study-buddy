/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#FAF8F5",
          dark: "#0F1420",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          dark: "#1A2036",
        },
        coral: {
          DEFAULT: "#E85A48",
          dark: "#FF6B5B",
        },
        gold: {
          DEFAULT: "#C99A2E",
          dark: "#F4C550",
        },
        ink: {
          DEFAULT: "#1A2036",
          dark: "#F0F1F5",
        },
        muted: {
          DEFAULT: "#6B7280",
          dark: "#8A93AB",
        },
      },
      fontFamily: {
        display: ["Sora", "sans-serif"],
        body: ["Inter", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
      },
      boxShadow: {
        soft: "0 4px 20px rgba(26, 32, 54, 0.06)",
        "soft-dark": "0 4px 24px rgba(0, 0, 0, 0.35)",
        lift: "0 12px 32px rgba(26, 32, 54, 0.12)",
        "lift-dark": "0 12px 32px rgba(0, 0, 0, 0.45)",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out",
      },
    },
  },
  plugins: [],
};
