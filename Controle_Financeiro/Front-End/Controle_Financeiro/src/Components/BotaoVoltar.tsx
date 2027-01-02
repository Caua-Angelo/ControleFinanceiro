import { useNavigate } from "react-router-dom";

import { usePassosNaTela } from "../Utils/passosNaTela";

/**
 * "← Voltar" das telas fora das abas: volta para a tela anterior do site, com o mês que estava na URL. Quem abriu o
 * endereço direto (a primeira tela desta visita) vai para `seNaoHouver`.
 */
export function BotaoVoltar({ seNaoHouver }: { seNaoHouver: string }) {
  const navigate = useNavigate();
  const { passosNaTela, abertaDireto } = usePassosNaTela();

  return (
    <button
      type="button"
      onClick={() => (abertaDireto ? navigate(seNaoHouver) : navigate(-1 - passosNaTela))}
      className="alvo-toque -ml-2 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-texto transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta"
    >
      <span aria-hidden="true">←</span> Voltar
    </button>
  );
}
