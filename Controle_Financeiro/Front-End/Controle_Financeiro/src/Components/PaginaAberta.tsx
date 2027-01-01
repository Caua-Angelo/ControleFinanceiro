import type { ReactNode } from "react";
import { Link } from "react-router-dom";

import { FundoAurora } from "./FundoAurora";
import { Marca } from "./Marca";

const BOTAO = "rounded-lg px-3 py-2 text-sm font-semibold text-white transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60 sm:px-4";

/** Fundo, cabeçalho e rodapé das páginas que abrem sem login, como a Conheça. O conteúdo traz o próprio <main>. */
export function PaginaAberta({ children }: { children: ReactNode }) {
  const comConta = localStorage.getItem("token") !== null;

  return (
    <div className="relative isolate flex min-h-screen flex-col bg-oceano">
      <FundoAurora />
      <header className="sticky top-0 z-10 flex items-center justify-between gap-3 bg-abismo px-4 py-3 text-white shadow-md md:px-8">
        <Marca tamanho={36} />
        <nav aria-label="Conta" className="flex gap-2 sm:gap-3">
          {comConta ? (
            <Link to="/" className={`${BOTAO} botao-cheio bg-tinta hover:bg-tinta-escura`}>
              Abrir o Octapod
            </Link>
          ) : (
            <>
              <Link to="/login" className={`${BOTAO} border border-white/20 hover:bg-white/10`}>
                Entrar
              </Link>
              <Link to="/register" className={`${BOTAO} botao-cheio border border-tinta bg-tinta hover:bg-tinta-escura`}>
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </header>

      {children}

      <footer className="flex flex-wrap justify-center gap-x-4 pb-6 text-sm">
        <Link to="/contato" className="alvo-toque text-white underline">
          Contato
        </Link>
        <Link to="/privacidade" className="alvo-toque text-white underline">
          Política de privacidade
        </Link>
      </footer>
    </div>
  );
}
