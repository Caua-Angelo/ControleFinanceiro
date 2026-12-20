// Ícone usado quando o cartão não tem imagem cadastrada.
export function IconeCartao({ className = "h-9 w-12" }: { className?: string }) {
  return (
    <div
      data-testid="icone-cartao"
      className={`flex shrink-0 items-center justify-center rounded-md bg-linear-to-br from-abismo to-oceano text-white ${className}`}
    >
      <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="h-5 w-5">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <path d="M2 10h20" />
      </svg>
    </div>
  );
}
