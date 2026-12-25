import { useEffect, useState } from "react";

import { consultarCategoria } from "../Services/CategoriaService";
import { listarOrcamentos, type Orcamento } from "../Services/OrcamentoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";

export interface Limites {
  limites: Orcamento[];
  categorias: CategoriaResponse[];
  estado: "carregando" | "pronto" | "falhou";
  /** Troca os limites pelos que a API devolveu ao salvar. */
  trocar: (limites: Orcamento[]) => void;
}

/** Limites da conta e as categorias, usados pelo card de totais, pelo Orçamento e pela janela que os define. */
export function useLimites(): Limites {
  const [limites, trocar] = useState<Orcamento[]>([]);
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  const [estado, setEstado] = useState<Limites["estado"]>("carregando");

  useEffect(() => {
    let cancelado = false;
    Promise.all([listarOrcamentos(), consultarCategoria()])
      .then(([limitesData, categoriasData]) => {
        if (cancelado) return;
        trocar(limitesData);
        setCategorias(categoriasData);
        setEstado("pronto");
      })
      .catch((error) => {
        if (cancelado) return;
        console.error(error);
        setEstado("falhou");
      });
    return () => {
      cancelado = true;
    };
  }, []);

  return { limites, categorias, estado, trocar };
}
