import { api } from "./ApiService";

/**
 * Pedido para quando a página está fechando: o navegador o termina mesmo com a aba fechada.
 * Não espera a resposta.
 */
export function pedirAoSair(metodo: "DELETE" | "POST", rota: string, dados?: unknown) {
  const token = localStorage.getItem("token");
  if (!token) return;
  void fetch(`${api.defaults.baseURL}${rota}`, {
    method: metodo,
    keepalive: true,
    headers: { ...(dados !== undefined && { "Content-Type": "application/json" }), Authorization: `Bearer ${token}` },
    ...(dados !== undefined && { body: JSON.stringify(dados) }),
  }).catch(() => {});
}
