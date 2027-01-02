import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { cores, coresEscuras, type NomeCor } from "../src/theme/cores.ts";
import { MINIMOS } from "./lighthouse/notas.ts";

const raiz = "../../../";
const regras = readFileSync(`${raiz}AGENTS.md`, "utf-8");

it("o AGENTS.md traz as notas mínimas cobradas no CI", () => {
  const { celular, computador } = MINIMOS;
  expect(regras).toContain(`mínimo de ${celular.performance} no celular e ${computador.performance} no computador`);

  const outras = [celular, computador].flatMap((notas) => [notas.accessibility, notas["best-practices"], notas.seo]);
  expect(new Set(outras).size).toBe(1);
  expect(regras).toContain(`| Lighthouse, acessibilidade, boas práticas e SEO | ${outras[0]} |`);
});

it("o AGENTS.md manda atualizar a política de privacidade", () => {
  expect(regras).toContain("src/Pages/PrivacidadePage.tsx");
});

it("os arquivos e pastas citados no AGENTS.md existem", () => {
  const citados = [...regras.matchAll(/`((?:Controle_Financeiro|\.github)\/[^`\s]+|README\.md|DESIGN\.md)`/g)].map(([, caminho]) => caminho);

  expect(citados.length).toBeGreaterThan(5);
  expect(citados.filter((caminho) => !existsSync(raiz + caminho))).toEqual([]);
});

it("o DESIGN.md traz as medidas do botão, do campo e da janela, as mesmas do código", () => {
  const visual = readFileSync(`${raiz}DESIGN.md`, "utf-8");
  const pecas = readFileSync("src/Components/pecas.ts", "utf-8");

  expect(visual).toContain(`\`BOTAO_SECUNDARIO\`): ${Number(/"min-h-(\d+) /.exec(pecas)?.[1]) * 4}px de altura`);
  expect(visual).toContain(`\`CLASSE_CAMPO\`): ${/min-h-\[(\d+)px\]/.exec(pecas)?.[1]}px de altura`);
  for (const peca of ["Janela", "BotoesDaJanela", "opcaoCurta", "opcaoEmCaixa", "ListaVazia", "Paginacao"]) expect(visual).toContain(`\`${peca}\``);
});

it("o DESIGN.md é citado no AGENTS.md, e as cores dele são as do site", () => {
  expect(regras).toContain("`DESIGN.md`");

  const tabela = [...readFileSync(`${raiz}DESIGN.md`, "utf-8").matchAll(/^\| `([a-z-]+)` \| `(#\w{6})` \| `(#\w{6})` \|/gm)].map(([, nome, claro, escuro]) => [nome, claro, escuro]);
  expect(tabela.length).toBeGreaterThan(5);
  expect(tabela).toEqual(tabela.map(([nome]) => [nome, cores[nome as NomeCor], coresEscuras[nome as NomeCor]]));
});
