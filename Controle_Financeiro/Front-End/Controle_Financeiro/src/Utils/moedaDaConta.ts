import { getUsuarioLogado, salvarMoeda } from "../Services/UsuarioService";
import { definirMoeda, ehMoeda, MOEDA_PADRAO, moedaAtual, type Moeda } from "./moeda";

// Leva a moeda da conta para o navegador. A tela nunca espera por isso.

/** Aplica a moeda da conta neste navegador. Chamada ao abrir as telas com login. Diz se a moeda da tela mudou. */
export async function sincronizarMoeda(): Promise<boolean> {
  let moeda: string | null | undefined;
  try {
    moeda = (await getUsuarioLogado()).moeda;
  } catch {
    return false; // Fica a moeda deste navegador.
  }
  // A API antiga não manda o campo: fica a deste navegador.
  if (moeda === undefined) return false;
  const daConta = ehMoeda(moeda) ? moeda : MOEDA_PADRAO;
  if (daConta === moedaAtual()) return false;
  definirMoeda(daConta);
  return true;
}

/** Grava a moeda na conta e troca a tela. Se a gravação falhar, a tela volta para a moeda de antes. */
export async function escolherMoeda(moeda: Moeda): Promise<void> {
  const anterior = moedaAtual();
  definirMoeda(moeda);
  try {
    await salvarMoeda(moeda);
  } catch (erro) {
    definirMoeda(anterior);
    throw erro;
  }
}
