import type { ContaResponse } from "../Types/ContaResponse";
import { api } from "./ApiService";

export type TipoDeLink = "confirmacao" | "senha";

/** Só responde ao dono do site; para as outras contas a resposta é 404. */
export async function listarContas(): Promise<ContaResponse[]> {
  const response = await api.get<ContaResponse[]>("/admin/usuarios");
  return response.data;
}

/** O link vai para o e-mail da conta e não volta na resposta. */
export async function enviarLinkParaConta(id: number, tipo: TipoDeLink): Promise<void> {
  await api.post(`/admin/usuarios/${id}/${tipo}`);
}
