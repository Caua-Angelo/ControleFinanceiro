import toast from "react-hot-toast";

import { AvisoDesfazer } from "../Components/AvisoDesfazer";
import { excluirTransacoes, excluirTransacoesAoSair } from "../Services/TransacaoService";
import { mensagemErroApi } from "./mensagemErroApi";

/** Tempo para desfazer uma exclusão. */
export const PRAZO_DESFAZER = 6000;
const AVISO = "exclusao-com-desfazer";

interface Exclusao {
  ids: number[];
  prazo: ReturnType<typeof setTimeout>;
  /** Chamado depois que a API respondeu: true se excluiu. */
  aoTerminar: (excluiu: boolean) => void;
}

// Uma exclusão esperando o prazo por vez: uma nova confirma a anterior.
let pendente: Exclusao | null = null;

async function enviar(exclusao: Exclusao) {
  try {
    await excluirTransacoes(exclusao.ids);
    exclusao.aoTerminar(true);
  } catch (error) {
    console.error(error);
    const uma = exclusao.ids.length === 1;
    toast.error(mensagemErroApi(error, uma ? "Não foi possível excluir a transação. Ela voltou para a lista." : "Não foi possível excluir as transações. Elas voltaram para a lista."));
    exclusao.aoTerminar(false);
  }
}

/**
 * Tira as transações da tela na hora (quem chama esconde) e só manda a exclusão para a API quando o prazo de desfazer
 * acaba. "Desfazer" chama `aoDesfazer` e nada é enviado.
 */
export function excluirComDesfazer(ids: number[], { aoDesfazer, aoTerminar }: { aoDesfazer: () => void; aoTerminar: (excluiu: boolean) => void }) {
  void enviarExclusaoPendente();

  const exclusao: Exclusao = {
    ids,
    aoTerminar,
    prazo: setTimeout(() => {
      if (pendente === exclusao) pendente = null;
      toast.dismiss(AVISO);
      void enviar(exclusao);
    }, PRAZO_DESFAZER),
  };
  pendente = exclusao;

  const texto = ids.length === 1 ? "Transação excluída." : `${ids.length} transações excluídas.`;
  toast(
    <AvisoDesfazer
      texto={texto}
      onDesfazer={() => {
        if (pendente !== exclusao) return;
        clearTimeout(exclusao.prazo);
        pendente = null;
        toast.dismiss(AVISO);
        aoDesfazer();
      }}
    />,
    { id: AVISO, duration: PRAZO_DESFAZER },
  );
}

/** Se há uma exclusão esperando o prazo de desfazer. */
export const temExclusaoPendente = () => pendente !== null;

/** Envia agora a exclusão que esperava o prazo, como ao sair da conta. Termina depois da resposta da API. */
export async function enviarExclusaoPendente() {
  const exclusao = pendente;
  if (!exclusao) return;
  pendente = null;
  clearTimeout(exclusao.prazo);
  toast.dismiss(AVISO);
  await enviar(exclusao);
}

// Fechar a aba ou sair do site dentro do prazo mantém a exclusão.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => {
    const exclusao = pendente;
    if (!exclusao) return;
    pendente = null;
    clearTimeout(exclusao.prazo);
    excluirTransacoesAoSair(exclusao.ids);
  });
}
