import type { Tema } from "../Utils/tema";
import { api } from "./ApiService";

export interface UsuarioUpdateRequest {
  nome: string;
  /** "YYYY-MM-DD" */
  dataNascimento: string;
}
export interface UsuarioLogadoResponse {
  id: number;
  nome: string;
  /** "YYYY-MM-DD" */
  dataNascimento: string;
  email: string;
  emailConfirmado: boolean;
  /** Nulo se a pessoa nunca escolheu. */
  tema?: Tema | null;
}

export async function getUsuarioLogado() {
  const response = await api.get("/usuarios/me");
  return response.data as UsuarioLogadoResponse;
}

export async function atualizarUsuario(data: UsuarioUpdateRequest) {
  const response = await api.put("/usuarios/me", data);
  return response.data as UsuarioLogadoResponse;
}

export async function salvarTema(tema: Tema): Promise<void> {
  await api.put("/usuarios/me/tema", { tema });
}

/** Envia um link ao e-mail novo. O e-mail da conta só muda quando o link é confirmado. */
export async function pedirTrocaDeEmail(novoEmail: string, senha: string): Promise<void> {
  await api.post("/usuarios/me/email", { novoEmail, senha });
}

export async function deletarConta() {
  await api.delete("/usuarios/me");
}
