/** Primeira letra do primeiro e do último nome, em maiúsculas. */
export function iniciais(nome: string): string {
  const nomes = nome.trim().split(/\s+/).filter(Boolean);
  const letras = nomes.length > 1 ? [nomes[0], nomes[nomes.length - 1]] : nomes;
  return letras.map((parte) => [...parte][0].toLocaleUpperCase("pt-BR")).join("");
}
