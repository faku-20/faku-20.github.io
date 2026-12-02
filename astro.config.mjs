import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://faku-20.github.io",
  output: "static",
  build: { format: "file" },
  trailingSlash: "never",
});
