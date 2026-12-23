import { api } from "./ApiService";

const GITHUB = "https://api.github.com/repos/Caua-Angelo/ControleFinanceiro";

export const PASTA_SITE = "Controle_Financeiro/Front-End/";
export const PASTA_API = "Controle_Financeiro/Back-End/";

// O GitHub devolve no máximo 300 arquivos por comparação.
const LIMITE_DE_ARQUIVOS = 300;

export interface Mudanca {
  commit: string;
  titulo: string;
  pr: number | null;
  data: string;
}

interface CommitDoGitHub {
  sha: string;
  commit: { message: string; committer: { date: string } };
}

export async function buscarCommitDaApi(): Promise<string | null> {
  const response = await api.get<{ commit: string | null }>("/versao");
  return response.data.commit;
}

export async function buscarCommitDoSite(): Promise<string | null> {
  try {
    const response = await fetch("/versao.json", { cache: "no-store" });
    if (!response.ok) return null;
    return ((await response.json()) as { commit: string | null }).commit;
  } catch {
    // No ambiente local o arquivo não existe.
    return null;
  }
}

// Usa fetch, e não a instância "api", para o token da conta nunca ir para o GitHub.
async function github<T>(caminho: string): Promise<T> {
  const response = await fetch(`${GITHUB}${caminho}`, { headers: { Accept: "application/vnd.github+json" } });
  if (!response.ok) throw new Error(`GitHub respondeu ${response.status}`);
  return (await response.json()) as T;
}

export function lerMudanca({ sha, commit }: CommitDoGitHub): Mudanca {
  const linhas = commit.message.split("\n").filter((linha) => linha.trim());
  const merge = /^Merge pull request #(\d+)/.exec(linhas[0] ?? "");
  const original = (merge && linhas[1]) || linhas[0] || "";
  const titulo = original.replace(/^\w+(\([^)]*\))?!?:\s*/, "");

  return {
    commit: sha,
    titulo: titulo.charAt(0).toUpperCase() + titulo.slice(1),
    pr: merge ? Number(merge[1]) : null,
    data: commit.committer.date,
  };
}

/** Lê um commit ou a ponta de uma branch. */
export async function buscarMudanca(referencia: string): Promise<Mudanca> {
  return lerMudanca(await github<CommitDoGitHub>(`/commits/${encodeURIComponent(referencia)}`));
}

/** Diz se a main tem mudanças naquela pasta que ainda não estão no commit publicado. */
export async function temMudancaPendente(publicado: string, main: string, pasta: string): Promise<boolean> {
  if (publicado === main) return false;

  const { files = [] } = await github<{ files?: { filename: string }[] }>(
    `/compare/${encodeURIComponent(publicado)}...${encodeURIComponent(main)}`,
  );
  return files.length >= LIMITE_DE_ARQUIVOS || files.some((arquivo) => arquivo.filename.startsWith(pasta));
}
