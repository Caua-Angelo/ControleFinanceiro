/** Abre o "Salvar como" do navegador para um arquivo montado na própria página. */
export function baixarArquivo(conteudo: Blob, nome: string) {
  const endereco = URL.createObjectURL(conteudo);
  const link = document.createElement("a");
  link.href = endereco;
  link.download = nome;
  document.body.append(link);
  link.click();
  link.remove();
  // O Safari começa o download depois do clique; liberar na hora cancelaria.
  setTimeout(() => URL.revokeObjectURL(endereco), 60_000);
}
