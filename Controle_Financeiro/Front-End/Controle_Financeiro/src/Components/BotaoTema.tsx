import { useRef } from "react";
import { flushSync } from "react-dom";

import { animacoesLigadas } from "../Utils/animacoes";
import { useTema } from "../Utils/tema";
import { enviarTema } from "../Utils/temaDaConta";

/** Quanto dura o círculo que espalha o modo novo pela tela, em milissegundos. */
export const DURACAO_TROCA = 400;

/** Raio que cobre a tela inteira a partir do ponto (x, y): a distância até o canto mais longe. */
export function raioAteOCanto(x: number, y: number, largura: number, altura: number) {
  return Math.hypot(Math.max(x, largura - x), Math.max(y, altura - y));
}

/**
 * Botão do cabeçalho que troca entre o modo claro e o escuro e salva na conta. A lua leva ao escuro, e o sol, ao claro.
 * O modo novo se espalha num círculo que sai do botão, como o Animated Theme Toggler do Magic UI. Sem animações no
 * aparelho, ou num navegador sem View Transitions, a troca é na hora.
 */
export function BotaoTema() {
  const { tema, alternar } = useTema();
  const botao = useRef<HTMLButtonElement>(null);
  const escuro = tema === "escuro";
  const rotulo = escuro ? "Usar modo claro" : "Usar modo escuro";

  function trocar() {
    void enviarTema();
    const caixa = botao.current?.getBoundingClientRect();
    if (!caixa || typeof document.startViewTransition !== "function" || !animacoesLigadas()) {
      alternar();
      return;
    }

    const x = caixa.left + caixa.width / 2;
    const y = caixa.top + caixa.height / 2;
    const raio = raioAteOCanto(x, y, window.innerWidth, window.innerHeight);
    // flushSync: o ícone novo precisa estar na tela quando o navegador tira a foto do modo novo.
    const transicao = document.startViewTransition(() => flushSync(alternar));
    transicao.ready
      .then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${raio}px at ${x}px ${y}px)`] },
          { duration: DURACAO_TROCA, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
        );
      })
      .catch(() => {});
  }

  return (
    <button
      ref={botao}
      type="button"
      onClick={trocar}
      aria-label={rotulo}
      title={rotulo}
      className="alvo-toque flex items-center justify-center rounded-lg px-2 py-2 text-white/85 transition-colors hover:bg-tinta hover:text-white"
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="h-5 w-5">
        {escuro ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </>
        ) : (
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        )}
      </svg>
    </button>
  );
}
