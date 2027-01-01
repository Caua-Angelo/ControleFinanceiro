import { expect, it } from "vitest";

import { lerArquivo } from "./arquivos";

// Os cards das telas logadas se destacam pela sombra e pelo fundo mais escuro da página, sem contorno.
const CARDS = [
  "src/Components/CardSecao.tsx",
  "src/Components/CardDaAnalise.tsx",
  "src/Components/CalendarioMes.tsx",
  "src/Components/FaixaTotais.tsx",
  "src/Components/GastosPorCategoria.tsx",
  "src/Components/SuaCarteira.tsx",
  "src/Pages/index.tsx",
  "src/Pages/ImpostoDeRenda.tsx",
];

it.each(CARDS)("%s não tem card com contorno", (arquivo) => {
  const codigo = lerArquivo(arquivo);
  expect(codigo).toContain("rounded-2xl");
  expect(codigo).not.toMatch(/rounded-2xl border border-borda bg-superficie/);
});
