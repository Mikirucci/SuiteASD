import { fileURLToPath } from "node:url";

// The path is absolute because the build evaluates this file from another folder
const lightOnly = fileURLToPath(new URL("./postcss-light-only.cjs", import.meta.url));

const config = {
  plugins: { "@tailwindcss/postcss": {}, [lightOnly]: {} },
};

export default config;
