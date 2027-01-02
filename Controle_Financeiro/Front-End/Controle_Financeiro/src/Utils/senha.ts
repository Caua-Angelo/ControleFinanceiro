export const MINIMO_DA_SENHA = 8;

/** O que falta na senha nova, para mostrar no campo. */
export function problemaNaSenhaNova(senha: string): string | false {
  if (!senha) return "Escreva a senha nova.";
  return senha.length < MINIMO_DA_SENHA && `A senha deve ter no mínimo ${MINIMO_DA_SENHA} caracteres.`;
}

/** O que falta na repetição da senha nova. */
export function problemaNaConfirmacao(senha: string, confirmacao: string): string | false {
  if (!confirmacao) return "Repita a senha nova.";
  return senha !== confirmacao && "As duas senhas estão diferentes. Digite a mesma nas duas caixas.";
}
