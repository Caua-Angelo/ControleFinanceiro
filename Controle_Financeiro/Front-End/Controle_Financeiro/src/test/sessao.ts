import { guardarUltimosDados } from "../Utils/ultimosDados";

const CONTA_NO_DOTNET = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier";

/** Um login sem assinatura, com os mesmos campos do que a API gera. */
export const tokenDaConta = (conta: string, exp = 4102444800) => `cabecalho.${btoa(JSON.stringify({ [CONTA_NO_DOTNET]: conta, exp }))}.assinatura`;

export const entrarNaConta = (conta: string) => localStorage.setItem("token", tokenDaConta(conta));

/** Entra na conta 1 com uma meta guardada, para conferir se ela é apagada. */
export function entrarComDadosGuardados() {
  entrarNaConta("1");
  guardarUltimosDados("metas", { metas: [] }, "1");
}

export const chavesGuardadas = () => Object.keys(localStorage).filter((chave) => chave.startsWith("ultimos-dados"));
