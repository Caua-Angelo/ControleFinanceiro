import axios from "axios";

/** Mensagem devolvida pela API ou, sem ela, a mensagem padrão. */
export function mensagemErroApi(error: unknown, mensagemPadrao: string) {
  if (axios.isAxiosError<{ mensagem?: unknown }>(error)) {
    const mensagem = error.response?.data?.mensagem;
    if (typeof mensagem === "string" && mensagem.trim()) return mensagem;
  }

  return mensagemPadrao;
}
