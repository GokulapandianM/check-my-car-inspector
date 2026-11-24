import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        heading: ["var(--font-heading)", "ui-sans-serif", "system-ui", "sans-serif"],
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        primary: "#E8333A",
        charcoal: "#111827",
        surface: "#F8F9FA",
        success: "#16A34A",
        warning: "#D97706",
        danger: "#B91C1C",
      },
      borderRadius: {
        card: "14px",
        input: "12px",
        button: "10px",
      },
    },
  },
  plugins: [],
};

export default config;
