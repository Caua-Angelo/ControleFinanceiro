/** Seletor da lista de transações: todas, só as à vista/normais, só as compras parceladas ou o cadastro das recorrentes. */
export type TipoLancamento = "todos" | "normais" | "parceladas" | "recorrentes";

export const TIPOS_DE_LANCAMENTO: TipoLancamento[] = ["todos", "normais", "parceladas", "recorrentes"];
