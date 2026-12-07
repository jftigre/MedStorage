import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#edf8f6",
          100: "#d4efea",
          700: "#087568",
          800: "#075d55",
          900: "#104a44",
          DEFAULT: "#087568",
        },
        ok: {
          50: "#ecfdf5",
          100: "#d1fae5",
          700: "#047857",
          800: "#065f46",
          DEFAULT: "#059669",
        },
        warn: {
          50: "#fffbeb",
          100: "#fef3c7",
          700: "#b45309",
          800: "#92400e",
          DEFAULT: "#d97706",
        },
        danger: {
          50: "#fef2f2",
          100: "#fee2e2",
          700: "#b91c1c",
          800: "#991b1b",
          DEFAULT: "#dc2626",
        },
        teal: {
          50: "#edf8f6",
          100: "#d4efea",
          700: "#087568",
          800: "#075d55",
          900: "#104a44",
        },
        ink: "#18302e",
        mist: "#f4f7f6",
      },
      fontFamily: {
        sans: ["var(--font-lexend)", "sans-serif"],
        display: ["var(--font-epilogue)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
