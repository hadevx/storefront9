/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    // The design is built on a single warm-neutral ramp plus one accent, so the
    // default Tailwind palette is replaced rather than extended — that way a
    // stray `text-gray-500` fails loudly instead of quietly going off-brand.
    colors: {
      transparent: "transparent",
      current: "currentColor",
      white: "#FFFFFF",
      black: "#000000",
      paper: {
        DEFAULT: "#F5F3EF", // page background
        deep: "#EBE7E0", // recessed panels
        pure: "#FDFCFA", // cards sitting on paper
      },
      ink: {
        DEFAULT: "#0C0C0D", // headings, primary buttons
        soft: "#1A1A1D", // dark sections
        muted: "#6B6862", // body copy
        faint: "#9A968E", // captions, disabled
        line: "#DEDAD2", // hairlines on paper
      },
      accent: {
        DEFAULT: "#B4462F", // sale / urgency, used sparingly
        soft: "#F3E3DE",
      },
      positive: "#2F6B4F",
    },
    fontFamily: {
      sans: ['"Inter Tight"', "Inter", "system-ui", "-apple-system", "sans-serif"],
      body: ["Inter", "system-ui", "-apple-system", "sans-serif"],
      serif: ['"Instrument Serif"', "Georgia", "serif"],
      mono: ['"JetBrains Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
    },
    extend: {
      fontSize: {
        // Fluid display sizes — these carry the whole visual identity, so they
        // scale with the viewport instead of stepping at breakpoints.
        display: ["clamp(3.2rem, 12vw, 12rem)", { lineHeight: "0.86", letterSpacing: "-0.045em" }],
        hero: ["clamp(2.6rem, 7.5vw, 7rem)", { lineHeight: "0.92", letterSpacing: "-0.04em" }],
        title: ["clamp(2rem, 4.4vw, 3.75rem)", { lineHeight: "1", letterSpacing: "-0.035em" }],
        lead: ["clamp(1.05rem, 1.6vw, 1.375rem)", { lineHeight: "1.45", letterSpacing: "-0.01em" }],
        micro: ["0.6875rem", { lineHeight: "1", letterSpacing: "0.16em" }],
      },
      spacing: {
        section: "clamp(5rem, 12vw, 11rem)",
        gutter: "clamp(1.25rem, 4vw, 4.5rem)",
      },
      maxWidth: {
        shell: "108rem",
        prose: "38rem",
      },
      borderRadius: {
        card: "1.5rem",
        pill: "999px",
      },
      transitionTimingFunction: {
        // The single easing curve used for every UI transition in the app.
        smooth: "cubic-bezier(0.22, 1, 0.36, 1)",
        swift: "cubic-bezier(0.65, 0, 0.35, 1)",
      },
      keyframes: {
        marquee: {
          from: { transform: "translate3d(0,0,0)" },
          to: { transform: "translate3d(-50%,0,0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        marquee: "marquee 38s linear infinite",
        shimmer: "shimmer 1.6s infinite",
      },
    },
  },
  plugins: [],
};
