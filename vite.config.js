import { defineConfig } from "vite";

export default defineConfig({
  root: "source",
  base: "/rozcestnik/",
  build: {
    outDir: "../dist",
    emptyOutDir: true,
  },
});
