import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...nextVitals,
  ...nextTypescript,
  // always a block after if, else and for
  { rules: { curly: "error" } },
  { ignores: [".next/**", "next-env.d.ts"] },
];

export default eslintConfig;
