// Tailwind v4 ko DONO bundlers (Turbopack dev + Webpack prod build) par
// chalane ka standard tarika. Pehle sirf @tailwindcss/turbopack rule tha,
// jisse webpack build me utilities generate hi nahi hoti thi (site unstyled).
export default {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};
