import { api } from "./ApiService";
import { definirEmailPendente } from "../Utils/emailPendente";
import { limparSessao } from "../Utils/sessao";
import { esquecerTemaPendente } from "../Utils/temaDaConta";

export async function login(email: string, senha: string, manterConectado = false) {
  const response = await api.post("/auth/login", {
    email,
    senha,
    manterConectado,
  });

  const token = response.data.token;

  // Nada da conta anterior pode aparecer para a que está entrando.
  limparSessao();
  localStorage.setItem("token", token);
  esquecerTemaPendente();
  // Só o "false" explícito mostra o modal: a API antiga não manda o campo.
  definirEmailPendente(response.data.emailConfirmado === false);

  return token;
}
export async function Register(nome: string, dataNascimento: string, email: string, senha: string) {
  const response = await api.post("/auth/register", {
    nome,
    dataNascimento,
    email,
    senha,
  });
  return response;
}

export function logout() {
  limparSessao();
  definirEmailPendente(false);
}

export async function confirmarEmail(token: string): Promise<void> {
  await api.post("/auth/confirmar-email", { token });
}

export async function enviarConfirmacao(): Promise<void> {
  await api.post("/auth/enviar-confirmacao");
}

export async function pedirRecuperacaoSenha(email: string): Promise<string> {
  const response = await api.post("/auth/esqueci-senha", { email });
  return response.data.mensagem;
}

export async function redefinirSenha(token: string, novaSenha: string): Promise<void> {
  await api.post("/auth/redefinir-senha", { token, novaSenha });
}
