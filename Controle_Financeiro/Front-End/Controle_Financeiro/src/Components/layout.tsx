import { Link, Outlet, useLocation } from "react-router-dom";
import { Suspense, useEffect } from "react";

import { FundoOndas } from "./FundoOndas";
import { Marca } from "./Marca";
import { NavegacaoConta } from "./NavegacaoConta";
import { NOME_MARCA } from "../theme/marca";
import { sincronizarTema } from "../Utils/temaDaConta";
import { useEhDono } from "../Utils/useEhDono";

export default function Layout() {
  const local = useLocation();
  const resumo = local.pathname === "/";
  const ehDono = useEhDono();

  useEffect(() => {
    void sincronizarTema();
  }, []);

  return (
    <div className="relative isolate min-h-screen w-full flex flex-col bg-oceano">
      <a
        href="#conteudo"
        className="sr-only text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-60 focus:rounded-lg focus:bg-superficie focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-texto"
      >
        Pular para o conteúdo
      </a>
      <FundoOndas />
      {/* Navbar */}
      <header className={`sticky top-0 z-50 shadow-md ${resumo ? "bg-oceano/95 backdrop-blur" : "border-b border-white/10 bg-abismo"}`}>
        <nav className={resumo ? "mx-auto w-full max-w-400 px-4 py-3 md:px-6 lg:px-2" : "px-4 py-3 md:px-8"}>
          <div data-testid={resumo ? "cabecalho-integrado" : undefined} className={resumo ? "grid grid-cols-[minmax(0,1fr)_auto] gap-3 rounded-2xl border border-white/10 bg-abismo p-3 shadow-md shadow-abismo/25 2xl:flex 2xl:items-center 2xl:gap-4" : "flex items-center justify-between"}>
            <Link to="/" className={resumo ? "min-w-0 shrink-0 text-white" : "text-white"}>
              <Marca />
            </Link>

            {resumo && <div id="cabecalho-resumo-slot" className="col-span-2 min-w-0 2xl:order-2 2xl:flex-1" />}

            <NavegacaoConta key="navegacao-conta" ehDono={ehDono} className={resumo ? "col-start-2 row-start-1 2xl:order-3" : ""} />
          </div>
        </nav>
      </header>

      {/* Conteúdo */}
      <main id="conteudo" tabIndex={-1} className="outline-none flex-1 p-4 md:p-6">
        <Suspense fallback={<div className="min-h-screen" />}>
          <Outlet />
        </Suspense>
      </main>

      {/* Footer */}
      <footer className="flex min-h-10 flex-wrap items-center justify-center gap-x-4 text-sm text-white">
        <span>{NOME_MARCA}</span>
        <Link to="/privacidade" className="alvo-toque underline underline-offset-2">
          Política de privacidade
        </Link>
      </footer>
    </div>
  );
}
