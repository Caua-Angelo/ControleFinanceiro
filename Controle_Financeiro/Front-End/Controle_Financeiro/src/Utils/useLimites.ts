import { useCallback, useEffect, useState } from "react";

import { consultarCategoria } from "../Services/CategoriaService";
import { listarOrcamentos, type Orcamento } from "../Services/OrcamentoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";

export interface Limites {
  limites: Orcamento[];
  categorias: CategoriaResponse[];
  estado: "carregando" | "pronto" | "falhou";
  /** Troca os limites pelos que a API devolveu ao salvar. */
  trocar: (limites: Orcamento[]) => void;
  /** Busca de novo, depois de uma falha. */
  tentarDeNovo: () => void;
}

/** Limites da conta e as categorias, usados pelo card de totais, pelo Orçamento e pela janela que os define. */
export function useLimites(): Limites {
  const [limites, trocar] = useState<Orcamento[]>([]);
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  const [estado, setEstado] = useState<Limites["estado"]>("carregando");

  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;
    Promise.allSettled([listarOrcamentos(), consultarCategoria()]).then(([limitesResultado, categoriasResultado]) => {
      if (cancelado) return;
      // A aba Transações só precisa das categorias: elas valem mesmo se os limites falharem.
      if (limitesResultado.status === "fulfilled") trocar(limitesResultado.value);
      else console.error(limitesResultado.reason);
      if (categoriasResultado.status === "fulfilled") setCategorias(categoriasResultado.value);
      else console.error(categoriasResultado.reason);
      setEstado(limitesResultado.status === "fulfilled" && categoriasResultado.status === "fulfilled" ? "pronto" : "falhou");
    });
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  const tentarDeNovo = useCallback(() => {
    setEstado("carregando");
    setTentativa((atual) => atual + 1);
  }, []);

  return { limites, categorias, estado, trocar, tentarDeNovo };
}
