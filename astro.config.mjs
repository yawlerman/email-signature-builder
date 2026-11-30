import { defineConfig } from "astro/config";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

// gifenc's package entry is CommonJS. Node's SSR import cannot see its named
// exports, so point both the client and the prerender at the ESM build.
const gifenc = fileURLToPath(new URL("./node_modules/gifenc/dist/gifenc.esm.js", import.meta.url));

export default defineConfig({
  output: "static",
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: { gifenc },
    },
  },
});
