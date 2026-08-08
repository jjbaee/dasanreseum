/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#EAF4EC",
        coral: {
          DEFAULT: "#3F8F5F",
          dark: "#2F7048",
          light: "#D8EEDD",
        },
        plum: "#000000",
        muted: "#404040",
        sage: {
          DEFAULT: "#5B9AA0",
          light: "#DCEEF0",
        },
        gold: "#F0B429",
        tan: "#CFE0D2",
        // 다산리세움 고유 포인트 색 - 서재/학술 느낌의 앰버
        amber: {
          DEFAULT: "#B8863B",
          dark: "#8F6526",
          light: "#F3E6D0",
        },
      },
      fontFamily: {
        display: ["'Nanum Gothic'", "sans-serif"],
        body: ["'Nanum Gothic'", "sans-serif"],
        hero: ["'Song Myung'", "serif"],
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      boxShadow: {
        warm: "0 4px 20px -4px rgba(0, 0, 0, 0.10)",
        "warm-lg": "0 8px 30px -6px rgba(0, 0, 0, 0.16)",
      },
    },
  },
  plugins: [],
};
