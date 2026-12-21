/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(), 
  ],
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    // As telas do Resumo renderizam muitos elementos no jsdom; com todos os arquivos em paralelo, 5s fica no limite.
    testTimeout: 15000,
  },
});
