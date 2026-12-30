/** @type {import('tailwindcss').Config} */
const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: ["./src/**/*.{js,jsx}", "./public/index.html"],
  darkMode: ["selector", '[data-theme="dark"]'],
  theme: {
    extend: {
      // Values live in src/index.css so light and dark swap in one place.
      colors: {
        canvas: token("canvas"),
        surface: token("surface"),
        sunken: token("sunken"),
        line: token("line"),
        ink: token("ink"),
        muted: token("muted"),
        brand: token("brand"),
        "brand-strong": token("brand-strong"),
        "on-brand": token("on-brand"),
        good: token("good"),
        warn: token("warn"),
        bad: token("bad"),
        info: token("info"),
        star: token("star"),
      },
      fontFamily: {
        sans: ['"Figtree Variable"', "system-ui", "sans-serif"],
        display: ['"Bricolage Grotesque Variable"', '"Figtree Variable"', "sans-serif"],
      },
      boxShadow: {
        pop: "0 12px 40px -12px rgb(0 0 0 / 0.28)",
      },
      transitionTimingFunction: {
        out: "cubic-bezier(0.22, 1, 0.36, 1)",
      },
      keyframes: {
        rise: { from: { opacity: 0, transform: "translateY(10px)" } },
        fade: { from: { opacity: 0 } },
        "slide-in": { from: { transform: "translateX(100%)" } },
        pop: { from: { opacity: 0, transform: "scale(0.95)" } },
        grow: { from: { transform: "scaleX(0)" } },
        "grow-up": { from: { transform: "scaleY(0)" } },
        draw: { from: { strokeDashoffset: 1 }, to: { strokeDashoffset: 0 } },
        ping: { "75%, 100%": { transform: "scale(2)", opacity: 0 } },
      },
      animation: {
        rise: "rise 0.45s cubic-bezier(0.22, 1, 0.36, 1) backwards",
        fade: "fade 0.2s ease-out backwards",
        "slide-in": "slide-in 0.35s cubic-bezier(0.22, 1, 0.36, 1)",
        pop: "pop 0.25s cubic-bezier(0.22, 1, 0.36, 1)",
        grow: "grow 0.7s cubic-bezier(0.22, 1, 0.36, 1) backwards",
        "grow-up": "grow-up 0.6s cubic-bezier(0.22, 1, 0.36, 1) backwards",
        draw: "draw 1s cubic-bezier(0.22, 1, 0.36, 1)",
        ping: "ping 1.6s cubic-bezier(0, 0, 0.2, 1) infinite",
      },
    },
  },
  plugins: [],
};
