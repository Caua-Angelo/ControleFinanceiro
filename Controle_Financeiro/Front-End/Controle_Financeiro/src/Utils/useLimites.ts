import { useCallback, useEffect, useState } from "react";

import { consultarCategoria } from "../Services/CategoriaService";
import { horaDosDados } from "../Services/respostasRecentes";
import { listarOrcamentos, type Orcamento } from "../Services/OrcamentoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { contaAberta } from "./token";
import { guardarUltimosDados, lerUltimosDados } from "./ultimosDados";

export interface Limites {
  limites: Orcamento[];
  categorias: CategoriaResponse[];
  estado: "carregando" | "pronto" | "falhou";
  /** Falso enquanto os limites na tela são os da última visita. Salvar troca a lista inteira, então só pode depois da resposta. */
  atualizados: boolean;
  /** Se a busca falhou e a tela ficou com os limites da última visita, quando eles chegaram. */
  dadosDe: number | null;
  /** Troca os limites pelos que a API devolveu ao salvar. */
  trocar: (limites: Orcamento[]) => void;
  /** Busca de novo, depois de uma falha. */
  tentarDeNovo: () => void;
}

/** Limites da conta e as categorias, usados pelo card de totais, pelos gastos por categoria e pela janela que os define. */
export function useLimites(): Limites {
  const [copia] = useState(() => lerUltimosDados("limites"));
  const [limites, setLimites] = useState<Orcamento[]>(copia?.limites ?? []);
  const [categorias, setCategorias] = useState<CategoriaResponse[]>(copia?.categorias ?? []);
  const [busca, setBusca] = useState<Limites["estado"]>("carregando");

  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;
    const conta = contaAberta();
    Promise.allSettled([listarOrcamentos(), consultarCategoria()]).then(([limitesResultado, categoriasResultado]) => {
      if (cancelado) return;
      // A aba Transações só precisa das categorias: elas valem mesmo se os limites falharem.
      if (limitesResultado.status === "fulfilled") setLimites(limitesResultado.value);
      else console.error(limitesResultado.reason);
      if (categoriasResultado.status === "fulfilled") setCategorias(categoriasResultado.value);
      else console.error(categoriasResultado.reason);
      if (limitesResultado.status === "fulfilled" && categoriasResultado.status === "fulfilled") {
        setBusca("pronto");
        guardarUltimosDados("limites", { limites: limitesResultado.value, categorias: categoriasResultado.value }, conta, horaDosDados(limitesResultado.value, categoriasResultado.value));
      } else setBusca("falhou");
    });
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const tentarDeNovo = useCallback(() => {
    setBusca("carregando");
    setTentativa((atual) => atual + 1);
  }, []);

  const trocar = useCallback(
    (novos: Orcamento[]) => {
      setLimites(novos);
      guardarUltimosDados("limites", { limites: novos, categorias }, contaAberta());
    },
    [categorias],
  );

  return {
    limites,
    categorias,
    estado: copia ? "pronto" : busca,
    atualizados: busca === "pronto",
    dadosDe: busca === "falhou" ? (copia?.quando ?? null) : null,
    trocar,
    tentarDeNovo,
  };
}
