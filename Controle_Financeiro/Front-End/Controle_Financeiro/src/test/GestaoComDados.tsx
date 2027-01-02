import { useEffect, useState } from "react";

import { GestaoTransacoes } from "../Components/GestaoTransacoes";
import { consultarCategoria } from "../Services/CategoriaService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { TipoLancamento } from "../Types/TipoLancamento";
import { useLancamentos } from "../Utils/useLancamentos";

interface GestaoComDadosProps {
  mes: string;
  tipo: number | "todos";
  lista: TipoLancamento;
  onLista: (lista: TipoLancamento) => void;
  onAlterou?: () => void;
}

/** A aba Transações com os dados buscados como na página, sem o resto do Resumo. */
export function GestaoComDados({ onAlterou, ...tela }: GestaoComDadosProps) {
  const { transacoes, comprasParceladas, cartoes, versao, recarregar, excluir, excluirCompra } = useLancamentos();
  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);
  useEffect(() => {
    void consultarCategoria().then(setCategorias);
  }, []);

  return (
    <GestaoTransacoes
      {...tela}
      transacoes={transacoes}
      comprasParceladas={comprasParceladas}
      cartoes={cartoes}
      categorias={categorias}
      carregando={versao === 0}
      versao={versao}
      onAlterou={async () => {
        await recarregar();
        onAlterou?.();
      }}
      onExcluir={excluir}
      onExcluirCompra={excluirCompra}
    />
  );
}
