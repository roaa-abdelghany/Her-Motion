/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        blush: "#F8DDE3",
        rose: "#D98298",
        "deep-rose": "#B85C78",
        cream: "#FFF9F5",
        "soft-gray": "#F4F1F0",
        peach: "#FFF3E6",
        sage: "#E8EBE0",
        berry: "#93405B",
      },
      fontFamily: {
        heading: ["Poppins", "sans-serif"],
      },
      keyframes: {
        "toast-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "modal-in": {
          "0%": { opacity: "0", transform: "scale(0.98)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "drawer-in": {
          "0%": { transform: "translateX(100%)" },
          "100%": { transform: "translateX(0)" },
        },
      },
      animation: {
        "toast-in": "toast-in 0.2s ease-out",
        "fade-in": "fade-in 0.2s ease-out",
        "modal-in": "modal-in 0.2s ease-out",
        "drawer-in": "drawer-in 0.2s ease-out",
      },
    },
  },
  plugins: [],
};
