import { useCallback, useSyncExternalStore } from "react";

import { cores, coresEscuras } from "../theme/cores";

// Modo claro ou escuro, guardado no navegador e na conta (temaDaConta.ts). Sem escolha, vale o modo do aparelho.
// public/tema.js faz a mesma conta antes de a página aparecer: mudou aqui, muda lá (tema.test.ts confere).

export type Tema = "claro" | "escuro";

export const CHAVE_TEMA = "tema";
const APARELHO_ESCURO = "(prefers-color-scheme: dark)";

const ouvintes = new Set<() => void>();
// Sem localStorage, a escolha vale até a página fechar.
let escolhaSemArmazenamento: Tema | null = null;

/** O que a pessoa escolheu neste navegador, ou nulo se nunca escolheu. */
export function lerEscolha(): Tema | null {
  try {
    const salvo = localStorage.getItem(CHAVE_TEMA);
    return salvo === "claro" || salvo === "escuro" ? salvo : null;
  } catch {
    return escolhaSemArmazenamento;
  }
}

export function lerTema(): Tema {
  return lerEscolha() ?? (window.matchMedia?.(APARELHO_ESCURO)?.matches ? "escuro" : "claro");
}

/** Põe o modo atual na página e avisa os componentes. */
function atualizar() {
  const tema = lerTema();
  document.documentElement.dataset.tema = tema;
  // Cor da barra do navegador no celular, igual à do cabeçalho.
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", (tema === "escuro" ? coresEscuras : cores).abismo);
  ouvintes.forEach((ouvinte) => ouvinte());
}

export function definirTema(tema: Tema) {
  try {
    localStorage.setItem(CHAVE_TEMA, tema);
  } catch {
    escolhaSemArmazenamento = tema;
  }
  atualizar();
}

/** Aplica o modo e acompanha mudanças feitas no aparelho e em outra aba. Chamada uma vez, ao abrir o site. */
export function acompanharTema() {
  atualizar();
  window.matchMedia?.(APARELHO_ESCURO)?.addEventListener("change", atualizar);
  window.addEventListener("storage", (evento) => {
    // A chave vem nula quando a outra aba limpa tudo.
    if (evento.key === CHAVE_TEMA || evento.key === null) atualizar();
  });
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  return () => {
    ouvintes.delete(ouvinte);
  };
}

export function useTema() {
  const tema = useSyncExternalStore(assinar, lerTema, () => "claro" as const);
  const alternar = useCallback(() => definirTema(lerTema() === "escuro" ? "claro" : "escuro"), []);
  return { tema, alternar };
}
