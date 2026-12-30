import { useState } from "react";

import { useTitulo } from "../Utils/useTitulo";

const OPCOES = [
  { id: "sequencial", titulo: "Preenchimento sequencial", explicacao: "Gasto, investimento e sobra preenchem em ordem." },
  { id: "continua", titulo: "Preenchimento contínuo", explicacao: "A barra inteira cresce mantendo as proporções." },
  { id: "mascara", titulo: "Revelação por máscara", explicacao: "Uma máscara revela a barra final da esquerda para a direita." },
  { id: "entrada", titulo: "Entrada suave com deslocamento", explicacao: "Cada trecho entra com um pequeno deslocamento e transparência." },
  { id: "rotulos", titulo: "Barra imediata; rótulos entram", explicacao: "As cores aparecem prontas; só os rótulos entram suavemente." },
] as const;

const PARTES = [
  { id: "gasto", rotulo: "Gasto", percentual: 53, valor: "R$ 3.318,00", cor: "bg-resumo-despesa from-resumo-despesa to-resumo-despesa-forte" },
  { id: "investido", rotulo: "Investido", percentual: 11, valor: "R$ 700,00", cor: "bg-resumo-investimento from-resumo-investimento to-resumo-investimento-forte" },
  { id: "sobrou", rotulo: "Sobrou", percentual: 36, valor: "R$ 2.224,70", cor: "bg-resumo-receita from-resumo-receita to-resumo-receita-forte" },
] as const;

function Barra({ opcao }: { opcao: (typeof OPCOES)[number]["id"] }) {
  const classe = {
    sequencial: "previsualizacao-sequencial",
    continua: "previsualizacao-continua",
    mascara: "previsualizacao-mascara",
    entrada: "previsualizacao-entrada",
    rotulos: "previsualizacao-rotulos",
  }[opcao];

  return (
    <div data-testid={`barra-${opcao}`} role="group" aria-label="Para onde foi a receita" className={`h-10 overflow-hidden rounded-xl bg-espuma ${classe}`}>
      <div className="previsualizacao-segmentos flex h-full w-full">
        {PARTES.map((parte) => (
          <div
            key={parte.id}
            aria-label={`${parte.rotulo}: ${parte.percentual}%, ${parte.valor}`}
            className={`previsualizacao-parte flex h-full min-w-0 items-center justify-center overflow-hidden bg-linear-to-r px-1 text-xs font-bold text-white ${parte.cor}`}
            style={{ flex: `${parte.percentual} 0 0px` }}
          >
            <span className="truncate">{parte.percentual}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function Comparacao() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {OPCOES.map((opcao, indice) => (
        <article key={opcao.id} className="rounded-2xl border border-borda bg-superficie p-4 shadow-lg shadow-abismo/10 sm:p-5">
          <div className="mb-2 flex items-center gap-2">
            <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-lg bg-espuma text-sm font-bold text-destaque">{indice + 1}</span>
            <h2 className="titulo-degrade text-base font-bold">{opcao.titulo}</h2>
          </div>
          <p className="mb-4 min-h-10 text-sm text-texto-suave">{opcao.explicacao}</p>
          <Barra opcao={opcao.id} />
          <div className={`${opcao.id === "rotulos" ? "previsualizacao-legenda" : ""} mt-2 flex flex-wrap justify-between gap-x-3 gap-y-1 text-xs text-texto-suave`}>
            {PARTES.map((parte) => <span key={parte.id}>{parte.rotulo}: {parte.valor}</span>)}
          </div>
        </article>
      ))}
    </div>
  );
}

export function PrevisualizacaoAnimacoesBarraPage() {
  const [rodada, setRodada] = useState(0);
  useTitulo("Animações da barra do resumo");

  return (
    <main id="conteudo" className="min-h-screen px-4 py-6 text-texto sm:px-6 lg:px-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-1 text-sm font-bold uppercase tracking-wider text-texto-suave">Prévia local · dados fictícios</p>
            <h1 className="titulo-degrade text-2xl font-bold sm:text-3xl">Animações da barra do resumo</h1>
            <p className="mt-2 max-w-2xl text-sm text-texto-suave">Compare os cinco movimentos usando a mesma proporção de gasto, investimento e sobra.</p>
          </div>
          <button type="button" onClick={() => setRodada((atual) => atual + 1)} className="alvo-toque rounded-xl bg-destaque px-4 py-2.5 font-bold text-white shadow-md hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque">
            Reproduzir todas
          </button>
        </header>
        <div key={rodada} data-testid="comparacao-animacoes">
          <Comparacao />
        </div>
        <p className="mt-4 text-xs text-texto-suave">A prévia não consulta nem altera dados da conta. As animações respeitam a preferência de movimento reduzido do aparelho.</p>
      </div>
    </main>
  );
}
