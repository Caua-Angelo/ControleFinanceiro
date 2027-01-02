import toast from "react-hot-toast";

import { AvisoDesfazer } from "../Components/AvisoDesfazer";
import { mensagemErroApi } from "./mensagemErroApi";

/** Tempo para desfazer uma exclusão. */
export const PRAZO_DESFAZER = 6000;
const AVISO = "exclusao-com-desfazer";

export interface Exclusao {
  /** Texto do aviso: "Meta excluída." */
  texto: string;
  /** Manda a exclusão para a API. */
  enviar: () => Promise<unknown>;
  /** A mesma exclusão quando a página está fechando, sem esperar a resposta. */
  aoSair: () => void;
  /** Mensagem quando a API falha sem dizer o motivo. */
  falha: string;
  aoDesfazer: () => void;
  /** Chamado depois que a API respondeu: true se excluiu. */
  aoTerminar: (excluiu: boolean) => void;
  /** Quem pediu, para uma tela que sai não enviar a exclusão de outra. */
  dono?: object;
}

// Uma exclusão esperando o prazo por vez: uma nova confirma a anterior.
let pendente: (Exclusao & { prazo: ReturnType<typeof setTimeout> }) | null = null;

async function enviar(exclusao: Exclusao) {
  try {
    await exclusao.enviar();
    exclusao.aoTerminar(true);
  } catch (error) {
    console.error(error);
    toast.error(mensagemErroApi(error, exclusao.falha));
    exclusao.aoTerminar(false);
  }
}

/** Tira a pendente da espera e a devolve. */
function soltarPendente() {
  const exclusao = pendente;
  if (!exclusao) return null;
  pendente = null;
  clearTimeout(exclusao.prazo);
  toast.dismiss(AVISO);
  return exclusao;
}

/**
 * Quem chama tira o item da tela na hora. A exclusão só vai para a API quando o prazo de desfazer acaba.
 * "Desfazer" chama `aoDesfazer` e nada é enviado.
 */
export function excluirComDesfazer(nova: Exclusao) {
  void enviarExclusaoPendente();

  const exclusao = { ...nova, prazo: setTimeout(() => void enviarExclusaoPendente(), PRAZO_DESFAZER) };
  pendente = exclusao;

  toast(
    <AvisoDesfazer
      texto={exclusao.texto}
      onDesfazer={() => {
        if (pendente !== exclusao) return;
        soltarPendente();
        exclusao.aoDesfazer();
      }}
    />,
    { id: AVISO, duration: PRAZO_DESFAZER },
  );
}

/** Se há uma exclusão esperando o prazo de desfazer. */
export const temExclusaoPendente = () => pendente !== null;

/** Envia agora a exclusão que esperava o prazo, como ao sair da conta. Com `dono`, só a dele. Termina depois da resposta da API. */
export async function enviarExclusaoPendente(dono?: object) {
  if (dono && pendente?.dono !== dono) return;
  const exclusao = soltarPendente();
  if (exclusao) await enviar(exclusao);
}

// Fechar a aba ou sair do site dentro do prazo mantém a exclusão.
if (typeof window !== "undefined") {
  window.addEventListener("pagehide", () => soltarPendente()?.aoSair());
}
