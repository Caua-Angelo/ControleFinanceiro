// npm run lighthouse: monta o site, mede as telas com o Lighthouse e sai com erro se uma nota ficar abaixo do mínimo.
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";
import { dadosFicticios } from "./apiFicticia.ts";
import { CATEGORIAS, conferirNotas, descrever, type Aparelho, type Relatorio } from "./notas.ts";
import { abrirServidor } from "./servidor.ts";

const PORTA = 4400;
const ENDERECO = `http://127.0.0.1:${PORTA}`;

const TELAS = {
  Login: "/login",
  "Visão geral": "/",
  Transações: "/?aba=transacoes",
  Análise: "/?aba=analise",
  Cartões: "/cartao",
};

/** No celular o desempenho varia mais, e a nota sai da medida do meio. */
const MEDIDAS: Record<Aparelho, number> = { celular: 3, computador: 1 };

const executar = promisify(execFile);
const node = (argumentos: string[], env = {}) => executar(process.execPath, argumentos, { env: { ...process.env, ...env } });

async function medir(url: string, aparelho: Aparelho, saida: string): Promise<Relatorio> {
  try {
    await node([
      "node_modules/lighthouse/cli/index.js",
      url,
      "--quiet",
      "--output=json",
      `--output-path=${saida}`,
      `--only-categories=${Object.keys(CATEGORIAS).join(",")}`,
      "--chrome-flags=--headless=new --no-sandbox",
      ...(aparelho === "computador" ? ["--preset=desktop"] : []),
    ]);
    return JSON.parse(readFileSync(saida, "utf-8")) as Relatorio;
  } catch (erro) {
    console.error(erro);
    return { categories: {}, audits: {} };
  } finally {
    rmSync(saida, { force: true });
  }
}

const pasta = mkdtempSync(join(tmpdir(), "octapod-lighthouse-"));
const site = join(pasta, "site");
let reprovado = false;

try {
  await node(["node_modules/vite/bin/vite.js", "build", "--outDir", site, "--logLevel", "error"], { VITE_API_URL: `${ENDERECO}/api` });
  const servidor = await abrirServidor(site, dadosFicticios(new Date()), PORTA);

  for (const [tela, caminho] of Object.entries(TELAS)) {
    for (const aparelho of ["celular", "computador"] as const) {
      const relatorios: Relatorio[] = [];
      // Uma de cada vez: duas medidas juntas disputam o processador e baixam a nota.
      for (let i = 0; i < MEDIDAS[aparelho]; i++) relatorios.push(await medir(ENDERECO + caminho, aparelho, join(pasta, "relatorio.json")));

      const resultados = conferirNotas(relatorios, aparelho);
      reprovado ||= resultados.some(({ passou }) => !passou);
      console.log(descrever(tela, aparelho, resultados));
    }
  }

  servidor.close();
} finally {
  rmSync(pasta, { recursive: true, force: true });
}

if (reprovado) process.exitCode = 1;
