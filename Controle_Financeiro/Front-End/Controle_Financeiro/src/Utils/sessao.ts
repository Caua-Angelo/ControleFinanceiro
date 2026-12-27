import { descartarRespostas } from "../Services/respostasRecentes";
import { esquecerTelaDepoisDoLogin } from "./telaDepoisDoLogin";
import { apagarUltimosDados } from "./ultimosDados";

/** Encerra a conta neste navegador: apaga o login, os últimos dados guardados e a tela que o próximo login abriria. */
export function limparSessao() {
  localStorage.removeItem("token");
  apagarUltimosDados();
  descartarRespostas();
  esquecerTelaDepoisDoLogin();
}
