import axios from "axios";

/** Mensagem devolvida pela API ou, sem ela, a mensagem padrão. */
export function mensagemErroApi(error: unknown, mensagemPadrao: string) {
  if (axios.isAxiosError<{ mensagem?: unknown }>(error)) {
    const mensagem = error.response?.data?.mensagem;
    if (typeof mensagem === "string" && mensagem.trim()) return mensagem;
  }

  return mensagemPadrao;
}

/** Ao carregar dados, a mensagem da API só interessa quando o limite de uso foi atingido (429). */
export function mensagemErroCarregar(error: unknown, mensagemPadrao: string) {
  const passouDoLimite = axios.isAxiosError(error) && error.response?.status === 429;
  return passouDoLimite ? mensagemErroApi(error, mensagemPadrao) : mensagemPadrao;
}
