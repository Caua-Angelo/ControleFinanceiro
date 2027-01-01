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

/** Encerra todos os logins da conta. */
export async function desconectarConta(id: number): Promise<void> {
  await api.post(`/admin/usuarios/${id}/desconectar`);
}

export async function bloquearConta(id: number): Promise<void> {
  await api.put(`/admin/usuarios/${id}/bloqueio`);
}

export async function desbloquearConta(id: number): Promise<void> {
  await api.delete(`/admin/usuarios/${id}/bloqueio`);
}

/** Apaga a conta e tudo que é dela. A API confere o e-mail da conta e a senha do dono. */
export async function excluirContaDoUsuario(id: number, email: string, senha: string): Promise<void> {
  await api.delete(`/admin/usuarios/${id}`, { data: { email, senha } });
}
