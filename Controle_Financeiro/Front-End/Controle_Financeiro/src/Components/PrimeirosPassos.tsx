import { useState } from "react";

import { UMA_COLUNA, useTelaPequena } from "../Utils/useTelaPequena";
import { CardSecao } from "./CardSecao";
import { ExemploCalendario, ExemploFatura, ExemploLimites, ExemploTotais, ParteDoExemplo } from "./ExemplosDoOctapod";
import { IconeAlvo, IconeCalendario, IconeFatura, IconeMais } from "./IconesSecao";
import { ItensQueAcendem } from "./ItensQueAcendem";

/** O que cada passo preenche no Octapod e o nome do botão que o faz. */
const EXEMPLOS = {
  cartao: { icone: <IconeFatura />, acao: "Cadastrar cartão", parte: "Fatura do mês", Exemplo: ExemploFatura },
  extrato: { icone: <IconeCalendario />, acao: "Importar extrato", parte: "Calendário de transações", Exemplo: ExemploCalendario },
  transacao: { icone: <IconeMais />, acao: "Adicionar transação", parte: "Resumo do mês", Exemplo: ExemploTotais },
  limites: { icone: <IconeAlvo />, acao: "Definir limites", parte: "Limites de gasto", Exemplo: ExemploLimites },
};

type IdDoPasso = keyof typeof EXEMPLOS;

export interface Passo {
  id: IdDoPasso;
  titulo: string;
  descricao: string;
  feito?: boolean;
  /** Sem ele, o passo ainda espera os dados que a janela precisa. */
  onAbrir?: () => void;
}

/** Por onde começar numa conta que ainda não tem nenhum lançamento. */
export function PrimeirosPassos({ passos, onDispensar }: { passos: Passo[]; onDispensar: () => void }) {
  const umaColuna = useTelaPequena(UMA_COLUNA);

  return (
    <CardSecao
      titulo="Primeiros passos"
      icone={<IconeMais />}
      informacao="Comece por onde preferir. Este card some depois da primeira transação."
      acoes={
        <button
          type="button"
          onClick={onDispensar}
          className="botao-contorno alvo-toque rounded-lg border border-borda px-4 py-2 text-sm font-semibold text-texto transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta"
        >
          Dispensar
        </button>
      }
    >
      <div data-testid="primeiros-passos">{umaColuna ? <PassosDiretos passos={passos} /> : <PassosComExemplo passos={passos} />}</div>
    </CardSecao>
  );
}

/** No celular o exemplo ocuparia a tela inteira: tocar no passo já o abre. */
function PassosDiretos({ passos }: { passos: Passo[] }) {
  return (
    <ol className="grid gap-3 md:grid-cols-2">
      {passos.map(({ titulo, descricao, feito = false, onAbrir }, indice) => (
        <li key={titulo}>
          <button
            type="button"
            onClick={onAbrir}
            disabled={!onAbrir}
            className="botao-contorno flex h-full w-full items-start gap-3 rounded-xl border border-borda bg-superficie p-4 text-left transition enabled:hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta disabled:cursor-not-allowed"
          >
            <span
              aria-hidden="true"
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-sm font-bold ${feito ? "bg-receita/15 text-receita" : "bg-tinta text-white"}`}
            >
              {feito ? "✓" : indice + 1}
            </span>
            <span className="min-w-0">
              <span className="block text-sm font-bold text-texto">
                {titulo}
                {feito && <span className="ml-2 font-semibold text-receita">Feito</span>}
              </span>
              <span className="mt-0.5 block text-sm text-texto-suave">{descricao}</span>
            </span>
          </button>
        </li>
      ))}
    </ol>
  );
}

function PassosComExemplo({ passos }: { passos: Passo[] }) {
  const [escolha, setEscolha] = useState<IdDoPasso | null>(null);
  const passo = passos.find(({ id }) => id === escolha) ?? passos.find(({ feito }) => !feito) ?? passos[0];

  return (
    <div className="grid grid-cols-[1fr_1.35fr] gap-6">
      <div>
        <ItensQueAcendem
          itens={passos.map(({ id, titulo, descricao, feito }) => ({ id, titulo, descricao, feito, icone: EXEMPLOS[id].icone }))}
          escolhido={passo.id}
          onEscolher={(id) => setEscolha(id as IdDoPasso)}
        />
        <button
          type="button"
          onClick={passo.onAbrir}
          disabled={!passo.onAbrir}
          className="botao-cheio mt-4 w-full rounded-lg bg-tinta px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-tinta-escura focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta focus-visible:ring-offset-2 focus-visible:ring-offset-superficie disabled:cursor-not-allowed"
        >
          {EXEMPLOS[passo.id].acao}
        </button>
      </div>
      <div className="rounded-2xl bg-espuma p-3">
        <div className="px-3.5 pb-2 pt-1 text-xs font-semibold text-texto-suave">Exemplo com dados inventados</div>
        <div className="space-y-1.5">
          {passos.map(({ id }) => {
            const { parte, Exemplo } = EXEMPLOS[id];
            return (
              <ParteDoExemplo key={id} titulo={parte} acesa={id === passo.id}>
                <Exemplo />
              </ParteDoExemplo>
            );
          })}
        </div>
      </div>
    </div>
  );
}
