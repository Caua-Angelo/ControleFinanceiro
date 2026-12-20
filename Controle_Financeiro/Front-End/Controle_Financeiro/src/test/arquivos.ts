/// <reference types="node" />
// Leitura de arquivos do projeto para os testes de identidade visual.
// O Vitest não entrega o conteúdo de .css via "?raw", então os testes leem do disco.
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

export const raizDoFront = join(dirname(fileURLToPath(import.meta.url)), "..", "..");

export function lerArquivo(caminho: string): string {
  return readFileSync(join(raizDoFront, caminho), "utf8");
}

export function existe(caminho: string): boolean {
  return existsSync(join(raizDoFront, caminho));
}

export function listarArquivos(pasta: string, filtro: (caminho: string) => boolean): string[] {
  const saida: string[] = [];
  const visitar = (dir: string) => {
    for (const entrada of readdirSync(dir, { withFileTypes: true })) {
      const completo = join(dir, entrada.name);
      if (entrada.isDirectory()) visitar(completo);
      else {
        const rel = relative(raizDoFront, completo).replaceAll("\\", "/");
        if (filtro(rel)) saida.push(rel);
      }
    }
  };
  visitar(join(raizDoFront, pasta));
  return saida.sort();
}
