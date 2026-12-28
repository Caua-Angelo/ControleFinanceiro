import { Link, Outlet } from "react-router-dom";
import { Suspense, useEffect, useState } from "react";

import { BotaoTema } from "./BotaoTema";
import { FundoOndas } from "./FundoOndas";
import { Marca } from "./Marca";
import { NOME_MARCA } from "../theme/marca";
import { sincronizarTema } from "../Utils/temaDaConta";
import { useEhDono } from "../Utils/useEhDono";
import { limparSessao } from "../Utils/sessao";
import { enviarExclusaoPendente } from "../Utils/exclusaoComDesfazer";

// O logo leva ao Resumo; Transações e Cartões são abertos pelas abas do Resumo.
const DESTINOS = [{ para: "/perfil", rotulo: "Perfil" }];
const DESTINOS_DO_DONO = [{ para: "/versao", rotulo: "Versão" }, ...DESTINOS];

export default function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const destinos = useEhDono() ? DESTINOS_DO_DONO : DESTINOS;

  useEffect(() => {
    void sincronizarTema();
  }, []);

  async function logout() {
    // A exclusão que esperava o "Desfazer" vai antes de o login sumir.
    await enviarExclusaoPendente();
    limparSessao();
    window.location.href = "/login";
  }

  function closeMenu() {
    setMenuOpen(false);
  }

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
      <header className="sticky top-0 z-50 bg-abismo border-b border-white/10 shadow-md">
        <nav className="px-4 md:px-8 py-3">
          <div className="flex items-center justify-between">
            {/* Logo / Nome */}
            <Link to="/" onClick={closeMenu} className="text-white">
              <Marca />
            </Link>

            <div className="flex items-center gap-2">
              {/* Menu desktop */}
              <div className="hidden md:flex items-center gap-2">
                {destinos.map((d) => (
                  <Link key={d.para} to={d.para} className={menuLink}>
                    {d.rotulo}
                  </Link>
                ))}

                <button onClick={logout} className={menuLink}>
                  Sair
                </button>
              </div>

              <BotaoTema />

              {/* Botão mobile */}
              <button onClick={() => setMenuOpen(!menuOpen)} className="alvo-toque md:hidden text-white text-2xl px-2" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen}>
                ☰
              </button>
            </div>
          </div>

          {/* Menu mobile */}
          {menuOpen && (
            <div className="md:hidden mt-4 flex flex-col gap-2 border-t border-white/20 pt-3" data-testid="menu-mobile">
              {destinos.map((d) => (
                <Link key={d.para} to={d.para} onClick={closeMenu} className={menuLink}>
                  {d.rotulo}
                </Link>
              ))}

              <button onClick={logout} className={`${menuLink} text-left`}>
                Sair
              </button>
            </div>
          )}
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

const menuLink = "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-white/85 hover:bg-tinta hover:text-white transition-colors";
