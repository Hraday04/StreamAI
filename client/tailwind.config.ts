// import type { Config } from "tailwindcss";

// const config: Config = {
//   content: [
//     "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
//     "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
//     "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
//   ],
//   theme: {
//     extend: {
//       colors: {
//         background: "#09090b", // Deep matte black
//         surface: "#18181b", // Slightly lighter for cards
//         primary: "#E11D48", // Premium Rose/Crimson accent
//         "primary-hover": "#BE123C",
//         textMain: "#f4f4f5",
//         textMuted: "#a1a1aa",
//       },
//       backgroundImage: {
//         "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
//         "hero-gradient":
//           "linear-gradient(to top, #09090b 0%, transparent 100%)",
//       },
//       animation: {
//         "fade-in": "fadeIn 0.5s ease-in-out",
//         "slide-up": "slideUp 0.5s ease-out",
//       },
//       keyframes: {
//         fadeIn: {
//           "0%": { opacity: "0" },
//           "100%": { opacity: "1" },
//         },
//         slideUp: {
//           "0%": { transform: "translateY(20px)", opacity: "0" },
//           "100%": { transform: "translateY(0)", opacity: "1" },
//         },
//       },
//     },
//   },
//   plugins: [],
// };
// export default config;

import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/styles/**/*.{css,scss}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#09090b",
        surface: "#18181b",
        primary: "#E11D48",
        "primary-hover": "#BE123C",
        textMain: "#f4f4f5",
        textMuted: "#a1a1aa",
      },
      backgroundImage: {
        "hero-gradient":
          "linear-gradient(to top, #09090b 0%, transparent 100%)",
      },
    },
  },
  plugins: [],
};
export default config;