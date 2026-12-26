import { useCores } from "../theme/useCores";
import GlideSelect from "./reactBits/GlideSelect";

export type TipoSelecionado = number | "todos";

const OPCOES = [
  { value: "todos", label: "Todos os tipos" },
  { value: "1", label: "Receitas" },
  { value: "2", label: "Despesas" },
  { value: "3", label: "Investimentos" },
];

/** Filtro de tipo da barra do Resumo. */
export function FiltroTipo({ valor, onTrocar }: { valor: TipoSelecionado; onTrocar: (valor: TipoSelecionado) => void }) {
  const { cores, letras } = useCores();
  return (
    <GlideSelect
      ariaLabel="Tipo de lançamento"
      options={OPCOES}
      value={String(valor)}
      onChange={(novo) => onTrocar(novo === "todos" ? "todos" : Number(novo))}
      accentColor={letras.tinta}
      surfaceColor={cores.superficie}
      highlightColor={cores.espuma}
      textColor={cores.texto}
      className="rounded-xl border border-borda"
    />
  );
}
