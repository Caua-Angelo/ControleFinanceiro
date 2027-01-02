/** Por que o envio do formulário falhou. Fica perto do botão, até a próxima tentativa. */
export function ErroAoEnviar({ mensagem, className = "" }: { mensagem: string | null; className?: string }) {
  if (!mensagem) return null;
  return (
    <p role="alert" className={`rounded-lg bg-despesa/10 px-3 py-2 text-left text-sm text-despesa wrap-anywhere ${className}`}>
      {mensagem}
    </p>
  );
}
