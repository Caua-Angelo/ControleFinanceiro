import { useTema } from "../Utils/tema";
import { enviarTema } from "../Utils/temaDaConta";

/** Botão do cabeçalho que troca entre o modo claro e o escuro e salva na conta. A lua leva ao escuro, e o sol, ao claro. */
export function BotaoTema() {
  const { tema, alternar } = useTema();
  const escuro = tema === "escuro";
  const rotulo = escuro ? "Usar modo claro" : "Usar modo escuro";

  function trocar() {
    alternar();
    void enviarTema();
  }

  return (
    <button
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
