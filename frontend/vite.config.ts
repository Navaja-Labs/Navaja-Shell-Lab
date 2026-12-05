import { defineConfig } from "vite";

export default defineConfig({
  // Use "/" locally and the repository subpath on GitHub Pages.
  base: process.env.VITE_BASE_PATH || "/",
  build: {
    target: "es2020",
    sourcemap: false,
    cssMinify: true,
    reportCompressedSize: false
  },
  server: {
    host: "0.0.0.0"
  }
});
