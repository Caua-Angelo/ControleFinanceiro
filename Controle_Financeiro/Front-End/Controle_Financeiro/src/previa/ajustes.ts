declare const __PREVIA_CORES__: boolean | undefined;

import { useSyncExternalStore } from "react";

/** Os ajustes que a prévia liga e desliga. `onde` é o pedaço da tela para onde a página rola ao mexer nele. */
export const GRUPOS = [
  { id: "topo", titulo: "1. Barra superior", itens: [
    { id: "menu", nome: "Perfil, Versão e Sair num menu só", onde: "header" },
    { id: "mes", nome: "Mês e filtros fora do topo", onde: "header" },
    { id: "preso", nome: "Linha do mês sempre à vista", onde: "header" },
    { id: "filtro", nome: "Um filtro de tipo só", onde: "header" },
  ] },
  { id: "bordas", titulo: "2. Menos bordas", itens: [
    { id: "cards", nome: "Cards sem borda, fundo mais escuro", onde: "[data-testid=indicadores]" },
    { id: "dias", nome: "Calendário sem caixas", onde: "[data-testid=calendario],[data-testid=calendario-lista]" },
  ] },
  { id: "resumo", titulo: "3. Resumo do mês", itens: [
    { id: "kpis", nome: "Números maiores, com o Saldo", onde: "[data-testid=indicadores]" },
    { id: "acoes", nome: "Exportar e Imposto no botão ⋯", onde: "[data-testid=indicadores]" },
    { id: "barra", nome: "Barra fina, legenda embaixo", onde: "[data-testid=barra-receita]" },
  ] },
  { id: "calendario", titulo: "4. Calendário", itens: [
    { id: "centavos", nome: "Sempre com centavos", onde: "[data-testid=calendario],[data-testid=calendario-lista]" },
    { id: "cores", nome: "Uma cor por tipo", onde: "[data-testid=calendario],[data-testid=calendario-lista]" },
    { id: "celulas", nome: "Dias mais baixos e +X clicável", onde: "[data-testid=calendario]" },
  ] },
  { id: "lado", titulo: "5. Coluna da direita", itens: [
    { id: "trilhas", nome: "Barras mais grossas e visíveis", onde: "[data-testid=gastos-por-categoria]" },
    { id: "sobra", nome: "Aviso das metas mais leve", onde: "[data-testid=card-metas]" },
  ] },
  { id: "estrutura", titulo: "6. Nova estrutura", itens: [
    { id: "grade", nome: "Números no topo e colunas 70/30", onde: "header" },
  ] },
] as const;

export type Ajuste = (typeof GRUPOS)[number]["itens"][number]["id"];
export const TODOS: Ajuste[] = GRUPOS.flatMap((g) => g.itens.map((i) => i.id as Ajuste));

const CHAVE = "previa-ajustes-2";
/** Escolhas guardadas antes de existir a linha presa: ela entra ligada. */
const CHAVE_ANTIGA = "previa-ajustes";
interface Estado { ligados: Ajuste[]; antes: boolean }

function ler(): Ajuste[] {
  if (typeof __PREVIA_CORES__ !== "undefined" && __PREVIA_CORES__) return TODOS;
  try {
    const antigos = JSON.parse(localStorage.getItem(CHAVE_ANTIGA) ?? "null");
    const lidos = JSON.parse(localStorage.getItem(CHAVE) ?? "null") ?? (Array.isArray(antigos) ? [...antigos, "preso"] : null);
    if (Array.isArray(lidos)) return TODOS.filter((a) => lidos.includes(a));
  } catch { /* vale tudo ligado */ }
  return TODOS;
}

let estado: Estado = { ligados: ler(), antes: false };
const ouvintes = new Set<() => void>();
const valem = () => (estado.antes ? [] : estado.ligados);

function aplicar() {
  document.documentElement.dataset.ajustes = valem().join(" ");
}
aplicar();

export function mudar(novo: Partial<Estado>) {
  estado = { ...estado, ...novo };
  try { localStorage.setItem(CHAVE, JSON.stringify(estado.ligados)); } catch { /* só não guarda */ }
  aplicar();
  ouvintes.forEach((f) => f());
}

const assinar = (f: () => void) => { ouvintes.add(f); return () => { ouvintes.delete(f); }; };
export const useEstado = () => useSyncExternalStore(assinar, () => estado);
export const ligado = (a: Ajuste) => valem().includes(a);
export const useAjuste = (a: Ajuste) => useSyncExternalStore(assinar, () => ligado(a));
