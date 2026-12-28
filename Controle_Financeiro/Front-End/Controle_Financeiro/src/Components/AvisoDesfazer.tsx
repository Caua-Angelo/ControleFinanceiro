/**
 * Conteúdo do aviso "Transação excluída" com o botão "Desfazer". Os avisos deixam o clique passar; só o botão o recebe.
 */
export function AvisoDesfazer({ texto, onDesfazer }: { texto: string; onDesfazer: () => void }) {
  return (
    <span className="flex items-center gap-3">
      <span>{texto}</span>
      <button
        type="button"
        onClick={onDesfazer}
        style={{ pointerEvents: "auto" }}
        className="alvo-toque rounded-lg border border-tinta px-3 py-1 text-sm font-semibold text-tinta transition hover:bg-tinta/10 focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/30"
      >
        Desfazer
      </button>
    </span>
  );
}
