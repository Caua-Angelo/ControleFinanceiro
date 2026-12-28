/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { adiantarFonte } from "./ferramentas/adiantarFonte.ts";
import { adiantarResumo } from "./ferramentas/adiantarResumo.ts";
import { conectarNaApi } from "./ferramentas/conectarNaApi.ts";
import { dividirCodigo } from "./ferramentas/dividirCodigo.ts";
import { polvoNaPagina } from "./ferramentas/polvoNaPagina.ts";
import { metaPoliticaDeConteudo } from "./ferramentas/politicaDeConteudo.ts";
import { temaNaPagina } from "./ferramentas/temaNaPagina.ts";
import { arquivoDeVersao } from "./ferramentas/versao.ts";

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    arquivoDeVersao(),
    temaNaPagina(),
    polvoNaPagina(),
    adiantarFonte(),
    adiantarResumo(),
    conectarNaApi(),
    metaPoliticaDeConteudo(),
  ],
  build: { rolldownOptions: { output: { codeSplitting: dividirCodigo } } },
  test: {
    environment: "jsdom",
    setupFiles: "./src/test/setup.ts",
    // As telas do Resumo renderizam muitos elementos no jsdom; com todos os arquivos em paralelo, 5s fica no limite.
    testTimeout: 15000,
  },
});
