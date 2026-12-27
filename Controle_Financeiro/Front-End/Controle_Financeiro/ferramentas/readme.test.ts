import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

const raiz = "../../../";
const readme = readFileSync(`${raiz}README.md`, "utf-8");
const { dependencies, devDependencies } = JSON.parse(readFileSync("package.json", "utf-8"));
const projetoDaApi = readFileSync("../../Back-End/ControleFinanceiro.API/ControleFinanceiro.API.csproj", "utf-8");

/** "npm:typescript@^7.1.2" e "^19.3.1" viram "7.1" e "19", conforme as partes pedidas. */
const versao = (texto: string, partes: number) => /(\d+(?:\.\d+)*)[^@]*$/.exec(texto)![1].split(".").slice(0, partes).join(".");

const dotnet = /<TargetFramework>net(\d+\.\d+)</.exec(projetoDaApi)![1];
const react = versao(dependencies.react, 1);
const typescript = versao(devDependencies["@typescript/native"], 2);
const tailwind = versao(dependencies.tailwindcss, 1);
const vite = versao(devDependencies.vite, 1);

it.each([
  `badge/.NET-${dotnet}-`,
  `badge/React-${react}-`,
  `badge/TypeScript-${typescript}-`,
  `badge/TailwindCSS-${tailwind}-`,
  `.NET ${dotnet.split(".")[0]} e ASP.NET Core`,
  `React ${react}, TypeScript ${typescript.split(".")[0]} e Vite ${vite}`,
  `Tailwind CSS ${tailwind}`,
  `.NET ${dotnet.split(".")[0]} SDK`,
])("o README traz a versão usada: %s", (trecho) => {
  expect(readme).toContain(trecho);
});

it("o README traz o mesmo endereço da prévia do link", () => {
  const endereco = /property="og:url" content="([^"]+)\/"/.exec(readFileSync("index.html", "utf-8"))![1];

  expect(readme).toContain(`**Acesse:** ${endereco}\n`);
});

it("o README conta quantas telas o Lighthouse mede e cita cada aba do Resumo", () => {
  const telas = /const TELAS = \{([\s\S]*?)\n\};/.exec(readFileSync("ferramentas/lighthouse/medir.ts", "utf-8"))![1].trim().split("\n");
  expect(telas).toHaveLength(6);
  expect(readme).toContain("mede seis telas");
  for (const aba of ["Análise", "Investimentos"]) expect(readme).toContain(`- Aba ${aba},`);
});

it("o AGENTS.md manda manter o README atualizado", () => {
  expect(readFileSync(`${raiz}AGENTS.md`, "utf-8")).toMatch(/^## README$/m);
});
