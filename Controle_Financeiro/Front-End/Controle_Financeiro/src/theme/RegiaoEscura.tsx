import type { HTMLAttributes } from "react";

import { TemaDaRegiao } from "./useCores";

/**
 * Pedaço da tela que usa as cores do modo escuro também no modo claro.
 * O data-tema troca as variáveis do CSS (index.css), e o contexto troca as cores passadas pelo useCores.
 */
export function RegiaoEscura(props: HTMLAttributes<HTMLDivElement>) {
  return (
    <TemaDaRegiao.Provider value="escuro">
      <div data-tema="escuro" {...props} />
    </TemaDaRegiao.Provider>
  );
}
