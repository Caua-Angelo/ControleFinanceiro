import type { Moeda } from "../Utils/moeda";
import type { Tema } from "../Utils/tema";
import { api } from "./ApiService";
import { reaproveitar } from "./respostasRecentes";

export interface UsuarioUpdateRequest {
  nome: string;
  /** "YYYY-MM-DD", ou nulo se a pessoa não informou. */
  dataNascimento: string | null;
}
export interface UsuarioLogadoResponse {
  id: number;
  nome: string;
  /** "YYYY-MM-DD", ou nulo se a pessoa não informou. */
  dataNascimento: string | null;
  email: string;
  emailConfirmado: boolean;
  /** Falso em quem criou a conta pelo Google e ainda não criou uma senha. A API antiga não manda o campo. */
  temSenha?: boolean;
  /** Nulo se a pessoa nunca escolheu. */
  tema?: Tema | null;
  /** Código da moeda, como "USD". Nulo se a pessoa nunca escolheu: vale o real. A API antiga não manda o campo. */
  moeda?: string | null;
  /** Abrir o Resumo no mês seguinte depois que as faturas do mês vencem. A API antiga não manda o campo. */
  mostrarProximaFatura?: boolean;
  /** E-mail 3 dias antes de pagar cada fatura. Começa ligado. */
  lembreteVencimento?: boolean;
}

export function getUsuarioLogado() {
  return reaproveitar("/usuarios/me", async () => (await api.get<UsuarioLogadoResponse>("/usuarios/me")).data);
}

export async function atualizarUsuario(data: UsuarioUpdateRequest) {
  const response = await api.put("/usuarios/me", data);
  return response.data as UsuarioLogadoResponse;
}

export async function salvarTema(tema: Tema): Promise<void> {
  await api.put("/usuarios/me/tema", { tema });
}

export async function salvarMoeda(moeda: Moeda): Promise<void> {
  await api.put("/usuarios/me/moeda", { moeda });
}

export async function salvarMostrarProximaFatura(mostrar: boolean): Promise<void> {
  await api.put("/usuarios/me/proxima-fatura", { mostrar });
}

export async function salvarLembreteVencimento(ligado: boolean): Promise<void> {
  await api.put("/usuarios/me/lembrete-vencimento", { ligado });
}

/** Desliga o lembrete pelo link do e-mail, sem login. */
export async function desligarLembretePeloLink(codigo: string): Promise<void> {
  await api.post("/lembretes/desligar", { codigo });
}

/** Envia um link ao e-mail novo. O e-mail da conta só muda quando o link é confirmado. */
export async function pedirTrocaDeEmail(novoEmail: string, senha: string): Promise<void> {
  await api.post("/usuarios/me/email", { novoEmail, senha });
}

/** Encerra todas as sessões da conta, inclusive esta. */
export async function trocarSenha(senhaAtual: string, novaSenha: string): Promise<void> {
  await api.put("/usuarios/me/senha", { senhaAtual, novaSenha });
}

/** Apaga a conta e tudo que é dela. Não dá para desfazer. */
export async function excluirConta(senha: string): Promise<void> {
  await api.delete("/usuarios/me", { data: { senha } });
}
