import type { CartaoResponse } from "../Services/CartaoService";
import type { Meta } from "../Services/MetaService";
import type { Orcamento } from "../Services/OrcamentoService";
import type { PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { contaAberta } from "./token";

// Cópia da última resposta da API, para o Resumo abrir na hora. Existe só enquanto a conta está aberta neste navegador.

/** Aumente quando mudar os campos de alguma parte: as cópias antigas são descartadas. */
const FORMATO = 2;

interface Partes {
  lancamentos: {
    transacoes: TransacaoResponse[];
    comprasParceladas: CompraParceladaResponse[];
    cartoes: CartaoResponse[];
    pagamentosFatura: PagamentoFaturaResponse[];
  };
  limites: { limites: Orcamento[]; categorias: CategoriaResponse[] };
  metas: { metas: Meta[] };
  preferencias: { mostrarProximaFatura: boolean };
}

export type ParteGuardada = keyof Partes;

export type Copia<P extends ParteGuardada> = Partes[P] & {
  /** Quando a API respondeu, em milissegundos. */
  quando: number;
};

/** As listas de cada parte, conferidas ao ler. */
const CAMPOS: { [P in ParteGuardada]: Array<keyof Partes[P]> } = {
  lancamentos: ["transacoes", "comprasParceladas", "cartoes", "pagamentosFatura"],
  limites: ["limites", "categorias"],
  metas: ["metas"],
  preferencias: [],
};

const chaveDa = (parte: ParteGuardada) => `ultimos-dados-${parte}`;

/** A cópia da conta aberta, ou nulo. Uma cópia de outra conta, de outro formato ou estragada é apagada. */
export function lerUltimosDados<P extends ParteGuardada>(parte: P): Copia<P> | null {
  try {
    const guardado = localStorage.getItem(chaveDa(parte));
    if (!guardado) return null;

    const { formato, conta, ...copia } = JSON.parse(guardado);
    const vale = formato === FORMATO && conta === contaAberta() && typeof copia.quando === "number";
    if (vale && CAMPOS[parte].every((campo) => Array.isArray(copia[campo]))) return copia;
  } catch {
    // Cópia estragada ou navegador sem localStorage.
  }
  apagar(parte);
  return null;
}

/**
 * Guarda uma resposta completa. `conta` é a que estava aberta quando a busca começou: se a pessoa saiu
 * ou trocou de conta enquanto a resposta vinha, nada é guardado.
 */
export function guardarUltimosDados<P extends ParteGuardada>(parte: P, dados: Partes[P], conta: string | null, quando = Date.now()) {
  try {
    if (!conta || conta !== contaAberta()) return;
    localStorage.setItem(chaveDa(parte), JSON.stringify({ formato: FORMATO, conta, quando, ...dados }));
  } catch {
    // Não coube. A cópia anterior ficaria cada vez mais velha, então ela também sai.
    apagar(parte);
  }
}

export function apagarUltimosDados() {
  (Object.keys(CAMPOS) as ParteGuardada[]).forEach(apagar);
}

function apagar(parte: ParteGuardada) {
  try {
    localStorage.removeItem(chaveDa(parte));
  } catch {
    // Sem localStorage não há o que apagar.
  }
}
