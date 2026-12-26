import { getUsuarioLogado, salvarTema } from "../Services/UsuarioService";
import { definirTema, lerEscolha, lerTema, type Tema } from "./tema";

// Leva o tema do navegador para a conta e da conta para o navegador. A tela nunca espera por isso.

/** Marca uma escolha que ainda não chegou à conta, para ela ir na próxima abertura do site. */
const CHAVE_TEMA_PENDENTE = "tema-pendente";

let envio: Promise<void> | null = null;
let escolhas = 0;

/** Grava na conta o tema que está na tela. */
export function enviarTema(): Promise<void> {
  escolhas++;
  localStorage.setItem(CHAVE_TEMA_PENDENTE, "1");
  // Um envio por vez: se houver outro clique no meio, o envio em andamento manda também o novo tema.
  envio ??= enviarAteOUltimo().finally(() => {
    envio = null;
  });
  return envio;
}

async function enviarAteOUltimo() {
  try {
    let enviado: Tema;
    do {
      enviado = lerTema();
      await salvarTema(enviado);
    } while (enviado !== lerTema());
    localStorage.removeItem(CHAVE_TEMA_PENDENTE);
  } catch {
    // Continua pendente.
  }
}

/** Aplica o tema da conta neste navegador. Chamada ao abrir as telas com login. */
export async function sincronizarTema(): Promise<void> {
  if (localStorage.getItem(CHAVE_TEMA_PENDENTE)) return enviarTema();

  const escolhasAntes = escolhas;
  let tema: Tema | null | undefined;
  try {
    tema = (await getUsuarioLogado()).tema;
  } catch {
    return; // Fica o tema deste navegador.
  }

  // A pessoa trocou enquanto a resposta não vinha: vale o clique.
  if (escolhas !== escolhasAntes) return;

  if (tema) definirTema(tema);
  // Só o nulo quer dizer "nunca escolheu": a API antiga não manda o campo.
  else if (tema === null && lerEscolha()) return enviarTema();
}

/** Esquece a escolha não enviada, para ela não ir parar na conta que está entrando. */
export function esquecerTemaPendente() {
  localStorage.removeItem(CHAVE_TEMA_PENDENTE);
}
