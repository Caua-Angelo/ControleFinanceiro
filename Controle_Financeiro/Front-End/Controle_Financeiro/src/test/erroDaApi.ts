import { AxiosError, type InternalAxiosRequestConfig } from "axios";

/** Erro do axios como o que chega quando a API recusa um pedido com `{ mensagem }`. */
export function erroDaApi(status: number, mensagem: string, extras: Record<string, unknown> = {}) {
  return new AxiosError(String(status), "ERR_BAD_REQUEST", undefined, null, {
    status,
    statusText: "",
    headers: {},
    config: {} as InternalAxiosRequestConfig,
    data: { mensagem, ...extras },
  });
}
