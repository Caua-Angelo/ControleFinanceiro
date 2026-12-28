/** Diz o que falta preencher: "Falta preencher: descrição, valor e data." Recebe o nome de cada campo e se ele está vazio. */
export function camposQueFaltam(campos: [nome: string, vazio: boolean][]) {
  const nomes = campos.filter(([, vazio]) => vazio).map(([nome]) => nome);
  const ultimo = nomes.pop();
  return `Falta preencher: ${nomes.length > 0 ? `${nomes.join(", ")} e ${ultimo}` : ultimo}.`;
}
