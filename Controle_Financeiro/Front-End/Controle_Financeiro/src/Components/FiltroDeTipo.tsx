/** "cartao" são as despesas pagas com cartão; só a Visão geral separa essas. */
export type TipoEscolhido = "todos" | 1 | 2 | 3 | "cartao";

const TIPOS: Array<{ id: TipoEscolhido; nome: string }> = [
  { id: "todos", nome: "Todos" },
  { id: 1, nome: "Receitas" },
  { id: 2, nome: "Despesas" },
  { id: 3, nome: "Investimentos" },
  { id: "cartao", nome: "Cartão" },
];

interface FiltroDeTipoProps {
  valor: TipoEscolhido;
  onTrocar: (valor: TipoEscolhido) => void;
  comCartao: boolean;
}

/** O filtro de tipo da página toda. No celular as opções ficam numa linha que rola com o dedo. */
export function FiltroDeTipo({ valor, onTrocar, comCartao }: FiltroDeTipoProps) {
  return (
    <div
      role="group"
      aria-label="Filtrar a página por tipo"
      className="flex min-w-0 gap-1.5 max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:overflow-x-auto max-sm:px-4 max-sm:py-1 max-sm:[scrollbar-width:none] sm:flex-wrap sm:max-xl:gap-1"
    >
      {TIPOS.filter(({ id }) => comCartao || id !== "cartao").map(({ id, nome }) => (
        <button
          key={id}
          type="button"
          aria-pressed={valor === id}
          onClick={() => onTrocar(id)}
          className={`alvo-toque shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold transition focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta/40 sm:max-xl:px-2.5 sm:max-xl:text-xs ${
            valor === id ? "bg-marcado text-white" : "bg-espuma/50 text-texto hover:bg-espuma"
          }`}
        >
          {nome}
        </button>
      ))}
    </div>
  );
}
