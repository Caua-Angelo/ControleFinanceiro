/** Seletor da lista de transações: todas, só as à vista/normais ou só as compras parceladas. */
export type TipoLancamento = "todos" | "normais" | "parceladas";

export const TIPOS_DE_LANCAMENTO: TipoLancamento[] = ["todos", "normais", "parceladas"];
