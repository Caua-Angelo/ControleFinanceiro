import { useEffect, useRef, useState } from "react";
import { BOTAO_SECUNDARIO } from "./pecas";

interface FalhaAoCarregarProps {
  /** O que não carregou: "Não foi possível carregar os cartões." */
  mensagem: string;
  /** Busca de novo. Com uma promessa, o botão espera por ela. */
  onTentar: () => void | Promise<void>;
  className?: string;
}

/** No lugar dos dados que não vieram: o que falhou e "Tentar de novo", sem precisar atualizar a página. */
export function FalhaAoCarregar({ mensagem, onTentar, className = "" }: FalhaAoCarregarProps) {
  const [tentando, setTentando] = useState(false);
  const montado = useRef(true);
  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  async function tentar() {
    if (tentando) return;
    setTentando(true);
    try {
      await onTentar();
    } finally {
      if (montado.current) setTentando(false);
    }
  }

  return (
    <div role="alert" className={`flex flex-wrap items-center gap-3 text-sm text-despesa ${className}`}>
      <span>{mensagem}</span>
      {/* aria-disabled, e não disabled, para o foco do teclado continuar no botão. */}
      <button
        type="button"
        aria-disabled={tentando}
        onClick={() => void tentar()}
        className={BOTAO_SECUNDARIO}
      >
        {tentando ? "Tentando..." : "Tentar de novo"}
      </button>
    </div>
  );
}
