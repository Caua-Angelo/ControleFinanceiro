/** Uma conta na página Usuários, que só o dono do site abre. */
export interface ContaResponse {
  id: number;
  nome: string;
  email: string;
  /** Nulo nas contas mais antigas, de quando o site não guardava a data. */
  criadoEm: string | null;
  emailConfirmado: boolean;
  temSenha: boolean;
  entraComGoogle: boolean;
  lancamentos: number;
  /** A conta do dono do site. */
  dono: boolean;
  bloqueada: boolean;
  /** Só o dia (AAAA-MM-DD). Nulo em quem não entrou desde que o site passou a guardar. */
  ultimoAcesso: string | null;
}
