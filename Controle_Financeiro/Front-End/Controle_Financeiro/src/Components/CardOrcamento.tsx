import dayjs from "dayjs";
import "dayjs/locale/pt-br";

import type { Limites } from "../Utils/useLimites";
import { formatarPercentual, formatarValor, PERCENTUAL_OCULTO } from "../Utils/formatarValor";
import { escreverPercentual, linhasDoOrcamento, type LinhaOrcamento, type ReceitaDosLimites } from "../Utils/orcamento";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

import { Button } from "./Button";
import { CardSecao } from "./CardSecao";
import { IconeAlvo } from "./IconesSecao";

const CORES = {
  folga: { barra: "bg-barra-receita", texto: "text-texto-suave" },
  atencao: { barra: "bg-amber-500", texto: "text-aviso" },
  passou: { barra: "bg-barra-despesa", texto: "text-despesa" },
} as const;

interface CardOrcamentoProps extends Pick<Limites, "limites" | "categorias" | "estado" | "atualizados"> {
  /** Mês do Período ("YYYY-MM") ou "todos". */
  mes: string;
  /** Despesas do mês, na mesma regra do total de Despesas. */
  despesas: Array<{ categoriaId: number; valor: number }>;
  /** Receita usada nos limites em %; nula em "todos". */
  receita: ReceitaDosLimites | null;
  onDefinir: () => void;
}

const nomeCurto = (chave: string) => dayjs(`${chave}-01`).locale("pt-br").format("MMM");

/** Limites por categoria na Visão geral: quanto já foi gasto no mês e quanto falta ou passou. */
export function CardOrcamento({ mes, despesas, receita, limites, categorias, estado, atualizados, onDefinir }: CardOrcamentoProps) {
  const { oculto } = useValoresVisiveis();
  const linhas = linhasDoOrcamento(limites, categorias, despesas, receita?.valor ?? 0);
  const todosOsMeses = mes === "todos";
  const calculadas = linhas.filter((linha) => linha.limite !== null);
  const somar = (campo: "gasto" | "limite") => formatarValor(calculadas.reduce((soma, linha) => soma + (linha[campo] ?? 0), 0), { oculto });
  const usaMesAnterior = receita?.doMesAnterior && linhas.some((linha) => linha.percentualDaReceita !== null);

  const descricao = todosOsMeses ? undefined : (
    <>
      <span className="inline-block first-letter:uppercase">{dayjs(`${mes}-01`).locale("pt-br").format("MMMM [de] YYYY")}</span>
      {calculadas.length > 0 && ` · ${somar("gasto")} de ${somar("limite")}`}
    </>
  );

  return (
    <div data-testid="card-orcamento">
      <CardSecao
        titulo="Limites de gasto"
        icone={<IconeAlvo />}
        descricao={descricao}
        // Salvar troca a lista inteira. Sem ter carregado os limites atuais, isso apagaria os que existem.
        acoes={estado === "pronto" && <Button label="Definir limites" variant="acao" disabled={!atualizados} onClick={onDefinir} />}
      >
        {estado === "carregando" && <p className="text-sm text-texto-suave">Carregando limites...</p>}
        {estado === "falhou" && <p className="text-sm text-texto-suave">Não foi possível carregar os limites. Atualize a página para tentar de novo.</p>}
        {estado === "pronto" &&
          (linhas.length === 0 ? (
            <p className="text-sm text-texto-suave">
              Defina quanto quer gastar por mês em cada categoria, em reais ou em % da receita, e acompanhe aqui quanto ainda resta.
            </p>
          ) : todosOsMeses ? (
            <p className="text-sm text-texto-suave">Escolha um mês para comparar os gastos com os limites.</p>
          ) : (
            <>
              <ul className="space-y-4">
                {linhas.map((linha) => (
                  <Linha key={linha.categoriaId} linha={linha} oculto={oculto} />
                ))}
              </ul>
              {usaMesAnterior && (
                <p className="mt-4 text-xs text-texto-suave">
                  Os limites em % usam a receita de {nomeCurto(receita.mes)}, porque a de {nomeCurto(mes)} ainda é menor.
                </p>
              )}
            </>
          ))}
      </CardSecao>
    </div>
  );
}

function Linha({ linha, oculto }: { linha: LinhaOrcamento; oculto: boolean }) {
  const { gasto, limite, percentualDaReceita } = linha;
  const cor = CORES[linha.situacao];
  const daReceita = percentualDaReceita === null ? null : `${oculto ? PERCENTUAL_OCULTO : escreverPercentual(percentualDaReceita)} da receita`;

  return (
    <li aria-label={linha.descricao}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 text-sm text-texto">
        <span className="min-w-0 font-semibold wrap-break-word">{linha.descricao}</span>
        <span className="tabular-nums">
          <strong>{formatarValor(gasto, { oculto })}</strong> de {limite === null ? daReceita : formatarValor(limite, { oculto })}
        </span>
      </div>
      <div className="my-1.5 h-2.5 overflow-hidden rounded-full bg-borda/60" aria-hidden="true">
        {!oculto && limite !== null && (
          <div data-testid="barra-orcamento" className={`h-full rounded-full ${cor.barra}`} style={{ width: `${Math.min((gasto / limite) * 100, 100)}%` }} />
        )}
      </div>
      <div className="flex justify-between gap-4 text-xs text-texto-suave">
        {limite === null ? (
          <span>Adicione uma receita neste mês para calcular o limite.</span>
        ) : (
          <span>
            {formatarPercentual(linha.percentual, { oculto })} do limite{daReceita && ` de ${daReceita}`}
          </span>
        )}
        {!oculto && limite !== null && (
          <span className={`shrink-0 ${cor.texto}`}>
            {linha.situacao === "passou" ? `Passou ${formatarValor(gasto - limite)} do limite` : `Ainda dá para gastar ${formatarValor(limite - gasto)}`}
          </span>
        )}
      </div>
    </li>
  );
}
