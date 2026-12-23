/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["'Be Vietnam Pro'", "system-ui", "sans-serif"],
        display: ["'Lora'", "Georgia", "serif"],
        mono: ["'JetBrains Mono'", "ui-monospace", "monospace"],
      },
      colors: {
        cream: "#F8F6F1",
        paper: "#FFFFFF",
        jomo: {
          DEFAULT: "#236B5B",
          dark: "#1B5045",
          light: "#EBF4F1",
        },
        fomo: {
          DEFAULT: "#B84E28",
          dark: "#96401F",
          light: "#FAF0EB",
        },
        teal: {
          50: "#F0FAF7",
          100: "#D9F2EA",
          200: "#B3E5D5",
          300: "#7CD2B8",
          400: "#45B897",
          500: "#219B7A",
          600: "#236B5B",
          700: "#1B5045",
          800: "#17453A",
          900: "#123B32",
        },
        indigo: {
          50: "#EEF2FF",
          100: "#E0E7FF",
          500: "#6366F1",
          600: "#4F46E5",
          700: "#4338CA",
        },
        amber: {
          warm: "#F59E0B",
          soft: "#FEF3C7",
        },
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        soft: "0 4px 24px -6px rgba(18, 68, 56, 0.10)",
        card: "0 2px 16px -4px rgba(18, 68, 56, 0.08)",
      },
    },
  },
  plugins: [],
};
