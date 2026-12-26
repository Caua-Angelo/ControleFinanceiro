import { descartarRespostas } from "../Services/respostasRecentes";
import { apagarUltimosDados } from "./ultimosDados";

/** Encerra a conta neste navegador: apaga o login e os últimos dados guardados. */
export function limparSessao() {
  localStorage.removeItem("token");
  apagarUltimosDados();
  descartarRespostas();
}
