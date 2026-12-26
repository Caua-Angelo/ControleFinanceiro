import { useValoresVisiveis } from "../Utils/valoresVisiveis";

/** Olhinho do Resumo: esconde ou mostra todos os valores em dinheiro do app. */
export function BotaoOcultarValores() {
  const { visiveis, alternar } = useValoresVisiveis();
  const rotulo = visiveis ? "Esconder valores" : "Mostrar valores";

  return (
    <button
      type="button"
      onClick={alternar}
      aria-pressed={!visiveis}
      aria-label={rotulo}
      title={rotulo}
      data-testid="botao-ocultar-valores"
      className="botao-contorno alvo-toque flex items-center justify-center rounded-lg border border-borda bg-superficie px-2 py-2 text-texto transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/20 sm:px-3"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-5 w-5">
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
        <circle cx="12" cy="12" r="3" />
        {!visiveis && <path data-testid="risco-olho" d="M3 3l18 18" />}
      </svg>
    </button>
  );
}
