import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const ler = (caminho: string) => readFileSync(`../../../${caminho}`, "utf-8");

it("o CodeQL analisa o site, a API e os workflows em todo PR e toda semana", () => {
  const fluxo = ler(".github/workflows/codeql.yml");

  for (const linguagem of ["csharp", "javascript-typescript", "actions"]) expect(fluxo).toMatch(new RegExp(`linguagem: \\[.*\\b${linguagem}\\b.*\\]`));
  for (const gatilho of ["push:", "pull_request:", "schedule:"]) expect(fluxo).toContain(`\n  ${gatilho}`);
  expect(fluxo).toContain("security-events: write");
  expect(fluxo).not.toContain("continue-on-error");
});

it("o SECURITY.md leva ao aviso particular de falhas", () => {
  expect(ler("SECURITY.md")).toMatch(/https:\/\/github\.com\/[^/]+\/[^/]+\/security\/advisories\/new/);
});

it("o modelo de PR pede antes, depois, proposta, testes e WAVE", () => {
  const modelo = ler(".github/pull_request_template.md");

  for (const parte of ["**Antes:**", "**Depois:**", "**Proposta:**", "## Testes", "WAVE"]) expect(modelo).toContain(parte);
});

it("a página Versão e o SECURITY.md usam o nome atual do repositório", () => {
  const servico = readFileSync("src/Services/VersaoService.ts", "utf-8");

  expect(servico).toContain('"https://api.github.com/repos/Caua-Angelo/Octapod"');
  expect(ler("SECURITY.md")).toContain("https://github.com/Caua-Angelo/Octapod/security/advisories/new");
  for (const texto of [servico, ler("SECURITY.md"), ler("README.md")]) expect(texto).not.toContain("Caua-Angelo/ControleFinanceiro");
});
