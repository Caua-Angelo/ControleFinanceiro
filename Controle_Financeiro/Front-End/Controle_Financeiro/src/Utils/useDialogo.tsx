import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { PerguntaDescartar } from "../Components/PerguntaDescartar";

const FOCAVEIS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

// Janelas abertas, da de baixo para a de cima. Só a de cima responde ao Esc, ao Tab e ao clique fora.
const pilha: object[] = [];
let overflowAntes = "";

interface OpcoesDoDialogo {
  onFechar: () => void;
  /** Enquanto algo está sendo salvo ou excluído, a janela não fecha. */
  ocupado?: boolean;
  /** Para a janela que continua montada quando está fechada. */
  aberto?: boolean;
  /** Com algo digitado e não salvo, fechar pergunta antes. */
  alterado?: boolean;
  /** Quem recebe o foco ao abrir. Sem ele, a própria janela. */
  focoInicial?: RefObject<HTMLElement | null>;
  /** O fundo clicável é o elemento em volta da janela. Sem isto, é a própria janela, que cobre a tela. */
  fundoEmVolta?: boolean;
}

/**
 * Comportamento de toda janela do site: o foco vai para ela e volta para quem a abriu; Esc e clique no fundo fecham;
 * o Tab não sai dela; a página atrás não rola. Com `alterado`, fechar pergunta antes de descartar.
 *
 * Devolve a ref do elemento com role="dialog", `fechar` (para o X e o Cancelar) e a pergunta, que a janela desenha.
 */
export function useDialogo({ onFechar, ocupado = false, aberto = true, alterado = false, focoInicial, fundoEmVolta = false }: OpcoesDoDialogo) {
  const dialogo = useRef<HTMLDivElement>(null);
  const [perguntando, setPerguntando] = useState(false);
  const atual = useRef({ onFechar, ocupado, alterado, fundoEmVolta });
  useEffect(() => {
    atual.current = { onFechar, ocupado, alterado, fundoEmVolta };
  });

  const fechar = useCallback(() => {
    if (atual.current.ocupado) return;
    if (atual.current.alterado) setPerguntando(true);
    else atual.current.onFechar();
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const eu = {};
    const quemAbriu = document.activeElement as HTMLElement | null;
    if (pilha.length === 0) {
      overflowAntes = document.body.style.overflow;
      document.body.style.overflow = "hidden";
    }
    pilha.push(eu);
    (focoInicial?.current ?? dialogo.current)?.focus();

    const noTopo = () => pilha[pilha.length - 1] === eu;

    const aoTeclar = (evento: KeyboardEvent) => {
      const janela = dialogo.current;
      if (!janela || !noTopo()) return;

      if (evento.key === "Escape") {
        // Uma caixinha aberta dentro da janela (como o seletor de mês) fecha com o próprio Esc.
        if (janela.querySelector('[role="dialog"]')) return;
        fechar();
        return;
      }

      if (evento.key === "Tab") {
        const focaveis = Array.from(janela.querySelectorAll<HTMLElement>(FOCAVEIS));
        if (focaveis.length === 0) {
          evento.preventDefault();
          return;
        }
        const primeiro = focaveis[0];
        const ultimo = focaveis[focaveis.length - 1];
        const ativo = document.activeElement;
        if (evento.shiftKey && (ativo === primeiro || ativo === janela || !janela.contains(ativo))) {
          evento.preventDefault();
          ultimo.focus();
        } else if (!evento.shiftKey && (ativo === ultimo || !janela.contains(ativo))) {
          evento.preventDefault();
          primeiro.focus();
        }
      }
    };

    const aoClicar = (evento: MouseEvent) => {
      const janela = dialogo.current;
      if (!janela || !noTopo()) return;
      const fundo = atual.current.fundoEmVolta ? janela.parentElement : janela;
      if (evento.target !== fundo) return;
      // Sem isto o navegador tira o foco de quem abriu a janela logo depois de ele voltar.
      evento.preventDefault();
      fechar();
    };

    document.addEventListener("keydown", aoTeclar);
    document.addEventListener("mousedown", aoClicar);
    return () => {
      document.removeEventListener("keydown", aoTeclar);
      document.removeEventListener("mousedown", aoClicar);
      pilha.splice(pilha.indexOf(eu), 1);
      if (pilha.length === 0) document.body.style.overflow = overflowAntes;
      if (quemAbriu?.isConnected) quemAbriu.focus();
    };
    // focoInicial é uma ref: lida só ao abrir.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aberto, fechar]);

  const confirmacao =
    aberto && perguntando ? (
      <PerguntaDescartar
        onContinuar={() => setPerguntando(false)}
        onDescartar={() => {
          setPerguntando(false);
          atual.current.onFechar();
        }}
      />
    ) : null;

  return { dialogo, fechar, confirmacao };
}
