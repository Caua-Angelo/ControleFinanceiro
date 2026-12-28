import type { Simulacao } from "./projecao";
import { contaAberta } from "./token";

// Escolhas da simulação, guardadas no navegador, separadas por conta.

export interface EscolhasDaSimulacao extends Omit<Simulacao, "carteira" | "dividendos"> {
  /** Nulo enquanto a pessoa não troca a soma da conta por outro valor. */
  carteira: number | null;
  aporte: number;
  /** Dividendos por ano, em %. Nulo enquanto a pessoa não troca a taxa da conta por outra. */
  taxa: number | null;
}

export type CampoDaSimulacao = Exclude<keyof EscolhasDaSimulacao, "reinvestir">;

export const PADRAO: EscolhasDaSimulacao = { carteira: null, aporte: 500, anos: 5, variacao: 0, taxa: null, reinvestir: true };

const MAIOR_VALOR = 1_000_000_000;
export const LIMITES: Record<CampoDaSimulacao, { minimo: number; maximo: number; inteiro?: boolean }> = {
  carteira: { minimo: 0, maximo: MAIOR_VALOR },
  aporte: { minimo: 0, maximo: MAIOR_VALOR },
  anos: { minimo: 1, maximo: 40, inteiro: true },
  variacao: { minimo: -50, maximo: 100 },
  taxa: { minimo: 0, maximo: 100 },
};

const cabe = (campo: CampoDaSimulacao, valor: unknown): valor is number => {
  const { minimo, maximo, inteiro } = LIMITES[campo];
  return typeof valor === "number" && Number.isFinite(valor) && valor >= minimo && valor <= maximo && (!inteiro || Number.isInteger(valor));
};

/** Número digitado, como "2.500", "8,5" ou "-3"; nulo quando não é número ou passa dos limites do campo. */
export function lerCampo(campo: CampoDaSimulacao, texto: string): number | null {
  const limpo = texto.trim().replace(/^[−–]/, "-");
  if (!/^-?[\d.,]+$/.test(limpo)) return null;
  const comMilhar = /^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(limpo);
  const valor = Number((comMilhar ? limpo.replaceAll(".", "") : limpo).replace(",", "."));
  return cabe(campo, valor) ? valor : null;
}

const chaveDaConta = (conta: string) => `simulacao-dividendos-${conta}`;

/** Um campo ausente ou inválido volta ao padrão. */
export function lerSimulacao(): EscolhasDaSimulacao {
  try {
    const conta = contaAberta();
    const guardado = (conta && (JSON.parse(localStorage.getItem(chaveDaConta(conta)) ?? "null") as Record<string, unknown> | null)) || {};
    const campos = (Object.keys(LIMITES) as CampoDaSimulacao[]).filter((campo) => cabe(campo, guardado[campo]));
    return {
      ...PADRAO,
      ...Object.fromEntries(campos.map((campo) => [campo, guardado[campo]])),
      reinvestir: typeof guardado.reinvestir === "boolean" ? guardado.reinvestir : PADRAO.reinvestir,
    };
  } catch {
    return PADRAO;
  }
}

export function guardarSimulacao(escolhas: EscolhasDaSimulacao) {
  try {
    const conta = contaAberta();
    if (conta) localStorage.setItem(chaveDaConta(conta), JSON.stringify(escolhas));
  } catch {
    // Sem localStorage, as escolhas valem só enquanto a tela está aberta.
  }
}

export function esquecerSimulacao(conta: string | null) {
  if (conta) localStorage.removeItem(chaveDaConta(conta));
}
