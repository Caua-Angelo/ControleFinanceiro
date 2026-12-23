import { execSync } from "node:child_process";
import type { Plugin } from "vite";

function commitDoGit(): string {
  return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString();
}

/** Commit do build: a Vercel informa pela variável; sem ela, vem do git. */
export function commitDoBuild(env: Record<string, string | undefined> = process.env, lerGit = commitDoGit): string | null {
  const daVercel = env.VERCEL_GIT_COMMIT_SHA?.trim();
  if (daVercel) return daVercel;

  try {
    return lerGit().trim() || null;
  } catch {
    return null;
  }
}

/** Grava /versao.json no build, para a página de versão saber qual commit do site está no ar. */
export function arquivoDeVersao(): Plugin {
  return {
    name: "arquivo-de-versao",
    apply: "build",
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "versao.json", source: JSON.stringify({ commit: commitDoBuild() }) });
    },
  };
}
