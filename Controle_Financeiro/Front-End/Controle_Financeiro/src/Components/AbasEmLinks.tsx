import { Link } from "react-router-dom";

import { RegiaoEscura } from "../theme/RegiaoEscura";
import { useEnderecoDaAba } from "../Utils/enderecoDasAbas";
import { ABAS_DO_RESUMO } from "../Utils/resumo";
import { CLASSE_DA_ABA, CLASSE_DA_BARRA } from "./classesDasAbas";

/** As abas do Resumo no cabeçalho das outras telas. Nenhuma fica marcada, porque a tela aberta não é uma delas. */
export function AbasEmLinks() {
  const enderecoDaAba = useEnderecoDaAba();

  return (
    <RegiaoEscura className="text-texto">
      <nav aria-label="Seções do resumo" className={CLASSE_DA_BARRA}>
        {ABAS_DO_RESUMO.map(({ id, nome }) => (
          <Link
            key={id}
            to={enderecoDaAba(id)}
            className={`alvo-toque ${CLASSE_DA_ABA} text-texto-suave transition-colors hover:bg-tinta/12 hover:text-tinta-escura focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta`}
          >
            {nome}
          </Link>
        ))}
      </nav>
    </RegiaoEscura>
  );
}
