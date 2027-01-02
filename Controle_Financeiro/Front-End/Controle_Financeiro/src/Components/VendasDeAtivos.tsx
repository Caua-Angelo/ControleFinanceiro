import dayjs from "dayjs";
import { useState } from "react";

import type { Vendas } from "../Utils/carteira";
import { formatarValor } from "../Utils/formatarValor";
import { CardDaAnalise } from "./CardDaAnalise";
import { Informacao } from "./Informacao";
import { usePreferenciaDaLista } from "../Utils/ordemDaLista";
import { Paginacao } from "./Paginacao";

const resultado = (lucro: number, oculto: boolean) => `${lucro < 0 && !oculto ? "Prejuízo" : "Lucro"} de ${formatarValor(Math.abs(lucro), { oculto })}`;

/** Quanto a pessoa ganhou ou perdeu em cada venda, da mais nova para a mais antiga. */
export function VendasDeAtivos({ vendas: { linhas, lucro }, oculto }: { vendas: Vendas; oculto: boolean }) {
  const [escolhida, setEscolhida] = useState(1);
  const [porPagina, setPorPagina] = usePreferenciaDaLista("porPagina");
  const pagina = Math.min(escolhida, Math.max(1, Math.ceil(linhas.length / porPagina)));
  const dinheiro = (valor: number) => formatarValor(valor, { oculto });
  const item = ({ id, nome, data, vendido, pago, lucro: ganho }: Vendas["linhas"][number]) => (
    <li key={id} className="flex items-center justify-between gap-4 border-t border-borda/50 py-3 tabular-nums">
      <div className="min-w-0">
        <p className="font-semibold wrap-anywhere">
          {nome} <span className="font-normal text-texto-suave">{dayjs(data).format("DD/MM/YYYY")}</span>
        </p>
        <p className="text-texto-suave">
          {pago !== null && `Pagou ${dinheiro(pago)}, `}
          {pago !== null ? "vendeu" : "Vendeu"} por {dinheiro(vendido)}
        </p>
      </div>
      {ganho === null ? (
        <span className="flex shrink-0 items-center gap-1 text-texto-suave">
          Sem cálculo
          <Informacao sobre={`a venda de ${nome}`}>Falta a quantidade nesta venda ou em alguma compra anterior. Preencha para ver o lucro.</Informacao>
        </span>
      ) : (
        <strong className={`shrink-0 text-right max-sm:max-w-28 ${oculto ? "text-texto" : ganho < 0 ? "text-resumo-despesa" : "text-resumo-receita"}`}>{resultado(ganho, oculto)}</strong>
      )}
    </li>
  );

  return (
    <CardDaAnalise titulo="Vendas" legenda={lucro === null ? undefined : `${resultado(lucro, oculto)} no total`}>
      <ul className="mt-3 text-sm text-texto">{linhas.slice((pagina - 1) * porPagina, pagina * porPagina).map(item)}</ul>
      <Paginacao id="vendas" nome="vendas" total={linhas.length} pagina={pagina} onPagina={setEscolhida} porPagina={porPagina} onPorPagina={setPorPagina} />
    </CardDaAnalise>
  );
}
