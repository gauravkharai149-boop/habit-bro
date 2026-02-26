/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Manrope'", "sans-serif"]
      },
      colors: {
        ink: {
          950: "#06080f",
          900: "#0a1020",
          800: "#111b32"
        },
        glass: {
          100: "rgba(214, 241, 255, 0.14)",
          200: "rgba(214, 241, 255, 0.2)",
          300: "rgba(214, 241, 255, 0.28)"
        },
        mint: {
          300: "#7fffd4",
          400: "#5fe6c3"
        },
        coral: {
          300: "#ff9f8c",
          400: "#f78b74"
        },
        azure: {
          300: "#78d6ff",
          400: "#54b8f8"
        }
      },
      boxShadow: {
        glass: "0 20px 60px rgba(0, 0, 0, 0.35)",
        soft: "0 10px 30px rgba(23, 144, 230, 0.2)"
      },
      keyframes: {
        rise: {
          "0%": { opacity: 0, transform: "translateY(10px)" },
          "100%": { opacity: 1, transform: "translateY(0)" }
        },
        pulseSlow: {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.015)" }
        }
      },
      animation: {
        rise: "rise 500ms ease-out both",
        pulseSlow: "pulseSlow 2.2s ease-in-out infinite"
      }
    }
  },
  plugins: []
};
