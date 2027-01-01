import dayjs from "dayjs";

import type { Vendas } from "../Utils/carteira";
import { formatarValor } from "../Utils/formatarValor";
import { CardDaAnalise } from "./CardDaAnalise";
import { Informacao } from "./Informacao";

const AO_ABRIR = 5;

const resultado = (lucro: number, oculto: boolean) => `${lucro < 0 && !oculto ? "Prejuízo" : "Lucro"} de ${formatarValor(Math.abs(lucro), { oculto })}`;

/** Quanto a pessoa ganhou ou perdeu em cada venda, da mais nova para a mais antiga. */
export function VendasDeAtivos({ vendas: { linhas, lucro }, oculto }: { vendas: Vendas; oculto: boolean }) {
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
      <ul className="mt-3 text-sm text-texto">{linhas.slice(0, AO_ABRIR).map(item)}</ul>
      {linhas.length > AO_ABRIR && (
        <details className="group text-sm text-texto">
          <summary className="flex min-h-10 cursor-pointer items-center border-t border-borda/50 font-semibold text-barra-tinta focus:outline-none focus-visible:ring-2 focus-visible:ring-barra-tinta group-open:hidden">Ver as {linhas.length} vendas</summary>
          <ul>{linhas.slice(AO_ABRIR).map(item)}</ul>
        </details>
      )}
    </CardDaAnalise>
  );
}
