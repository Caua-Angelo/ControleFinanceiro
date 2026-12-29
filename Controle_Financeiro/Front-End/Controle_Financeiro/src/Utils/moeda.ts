import { useSyncExternalStore } from "react";

// Moeda em que os valores aparecem. Muda só o símbolo: nenhum valor é convertido.
// Fica gravada na conta e, numa cópia, no navegador, para a tela já abrir com o símbolo certo.

export const MOEDAS = [
  { codigo: "BRL", nome: "Real brasileiro" },
  { codigo: "USD", nome: "Dólar americano" },
  { codigo: "EUR", nome: "Euro" },
  { codigo: "GBP", nome: "Libra esterlina" },
] as const;

export type Moeda = (typeof MOEDAS)[number]["codigo"];

/** A de quem nunca escolheu. */
export const MOEDA_PADRAO: Moeda = "BRL";

export const CHAVE_MOEDA = "moeda";

const ouvintes = new Set<() => void>();

export const ehMoeda = (valor: unknown): valor is Moeda => MOEDAS.some((m) => m.codigo === valor);

/** A moeda deste navegador. Ausente, desconhecida ou sem localStorage, vale o real. */
export function moedaAtual(): Moeda {
  try {
    const guardada = localStorage.getItem(CHAVE_MOEDA);
    return ehMoeda(guardada) ? guardada : MOEDA_PADRAO;
  } catch {
    return MOEDA_PADRAO;
  }
}

/** Troca a moeda da tela. O real não fica guardado: é o que vale sem escolha. */
export function definirMoeda(moeda: Moeda) {
  if (moeda === moedaAtual()) return;
  try {
    if (moeda === MOEDA_PADRAO) localStorage.removeItem(CHAVE_MOEDA);
    else localStorage.setItem(CHAVE_MOEDA, moeda);
  } catch {
    // Sem localStorage, a tela fica no real.
  }
  ouvintes.forEach((ouvinte) => ouvinte());
}

/** Esquece a moeda deste navegador, para ela não aparecer na próxima conta que entrar. */
export function esquecerMoeda() {
  definirMoeda(MOEDA_PADRAO);
}

/** Símbolo da moeda como o Intl escreve em português: "R$", "US$", "€", "£". */
export function simboloDaMoeda(moeda: Moeda = moedaAtual()): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: moeda }).formatToParts(0).find((parte) => parte.type === "currency")!.value;
}

function assinar(ouvinte: () => void) {
  ouvintes.add(ouvinte);
  const aoMudarEmOutraAba = (evento: StorageEvent) => {
    if (evento.key === CHAVE_MOEDA) ouvinte();
  };
  window.addEventListener("storage", aoMudarEmOutraAba);
  return () => {
    ouvintes.delete(ouvinte);
    window.removeEventListener("storage", aoMudarEmOutraAba);
  };
}

/** A moeda atual, para quem precisa desenhar de novo quando ela muda. */
export function useMoeda(): Moeda {
  return useSyncExternalStore(assinar, moedaAtual, () => MOEDA_PADRAO);
}

/** Tira o símbolo de moeda de um texto digitado ou colado: "US$ 10,00" vira "10,00". */
export const semSimboloDeMoeda = (texto: string) => texto.replace(/(?:US\$|R\$|€|£)\s*/i, "");
