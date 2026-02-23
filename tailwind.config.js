/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        cream: "#FAF9F6",
        gold: {
          DEFAULT: "#D4AF37",
          dark: "#B8860B" // Added for the text-gold-dark reference
        },
        charcoal: "#1A1A1A",
        foreground: "#1A1A1A",
        background: "#FAF9F6",
        muted: {
          foreground: "#71717A"
        },
        card: {
          DEFAULT: "#FFFFFF"
        },
        secondary: {
          DEFAULT: "#F4F4F5"
        },
        border: {
          DEFAULT: "#E5E7EB"
        }
      },
    },
  },
  plugins: [],
}