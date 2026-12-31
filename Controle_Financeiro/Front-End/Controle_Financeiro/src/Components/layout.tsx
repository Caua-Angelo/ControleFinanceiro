import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAjuste } from "../previa/ajustes";
import { MenuSuspenso } from "../previa/Menus";
import { BotaoOcultarValores } from "./BotaoOcultarValores";
import { Suspense, useEffect, useState } from "react";

import { BotaoTema } from "./BotaoTema";
import { FundoOndas } from "./FundoOndas";
import { Marca } from "./Marca";
import { NOME_MARCA } from "../theme/marca";
import { sincronizarTema } from "../Utils/temaDaConta";
import { sincronizarMoeda } from "../Utils/moedaDaConta";
import { useEhDono } from "../Utils/useEhDono";
import { limparSessao } from "../Utils/sessao";
import { enviarExclusaoPendente } from "../Utils/exclusaoComDesfazer";
import { LugarNoCabecalho } from "../Utils/lugarNoCabecalho";

// O logo leva ao Resumo; Transações e Cartões são abertos pelas abas do Resumo.
const DESTINOS = [{ para: "/perfil", rotulo: "Perfil" }];
const DESTINOS_DO_DONO = [{ para: "/versao", rotulo: "Versão" }, ...DESTINOS];

export default function Layout() {
  const navigate = useNavigate();
  const menuUnico = useAjuste("menu");
  const topoLimpo = useAjuste("mes");
  const [menuOpen, setMenuOpen] = useState(false);
  // Onde o Resumo põe as abas e os filtros, para o cabeçalho e a barra serem uma faixa só.
  const [lugarDaBarra, setLugarDaBarra] = useState<HTMLDivElement | null>(null);
  const destinos = useEhDono() ? DESTINOS_DO_DONO : DESTINOS;

  // Quando a moeda da conta é outra que a deste navegador, a tela é montada de novo, para os valores trocarem de símbolo.
  const [montagem, setMontagem] = useState(0);

  useEffect(() => {
    void sincronizarTema();
    void sincronizarMoeda().then((mudou) => {
      if (mudou) setMontagem((n) => n + 1);
    });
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
      {/*
        Cabeçalho. No Resumo, ele também leva as abas e os filtros:
        numa linha só a partir de 1800px; abaixo disso, logo e menu em cima e a barra embaixo.
        Abaixo de 1280px, com a barra, ele rola junto com a página, para não tomar a tela do celular.
      */}
      <header
        data-testid="cabecalho"
        className="sticky top-0 z-50 bg-abismo border-b border-white/10 shadow-md max-xl:has-[[data-barra-do-resumo]]:relative"
      >
        <nav className="px-4 md:px-8 py-3">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            {/* Logo / Nome */}
            <Link to="/" onClick={closeMenu} className="order-1 shrink-0 text-white">
              <Marca />
            </Link>

            <div
              ref={setLugarDaBarra}
              data-testid="lugar-da-barra"
              className={`order-3 basis-full empty:hidden min-[1800px]:order-2 min-[1800px]:min-w-0 min-[1800px]:flex-1 min-[1800px]:basis-auto ${topoLimpo ? "xl:order-2 xl:min-w-0 xl:flex-1 xl:basis-auto" : ""}`}
            />

            <div className={`order-2 flex items-center gap-2 min-[1800px]:order-3 ${topoLimpo ? "xl:order-3" : ""}`}>
              {menuUnico && <div data-tema="escuro" className="[&>button]:border-transparent [&>button]:bg-transparent"><BotaoOcultarValores /></div>}
              {/* Menu desktop */}
              {!menuUnico && <div className="hidden md:flex items-center gap-2">
                {destinos.map((d) => (
                  <Link key={d.para} to={d.para} className={menuLink}>
                    {d.rotulo}
                  </Link>
                ))}

                <button onClick={logout} className={menuLink}>
                  Sair
                </button>
              </div>}

              <BotaoTema />
              {menuUnico && (
                <MenuSuspenso
                  rotulo="Sua conta"
                  botao={<span aria-hidden="true">AT</span>}
                  classeDoBotao="flex size-9 items-center justify-center rounded-full bg-tinta text-xs font-bold text-white transition hover:bg-tinta-escura"
                  itens={[{ rotulo: "Perfil", onAbrir: () => navigate("/perfil") }, ...destinos.filter((d) => d.para === "/versao").map((d) => ({ rotulo: d.rotulo, onAbrir: () => navigate(d.para) })), { rotulo: "Sair", onAbrir: () => void logout() }]}
                />
              )}

              {/* Botão mobile */}
              {!menuUnico && <button onClick={() => setMenuOpen(!menuOpen)} className="alvo-toque md:hidden text-white text-2xl px-2" aria-label={menuOpen ? "Fechar menu" : "Abrir menu"} aria-expanded={menuOpen}>
                ☰
              </button>}
            </div>
          </div>

          {/* Menu mobile: abre logo abaixo do logo, antes das abas do Resumo. */}
          {menuOpen && !menuUnico && (
            <div className="md:hidden mt-3 flex flex-col gap-2 border-t border-white/20 pt-3" data-testid="menu-mobile">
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
        <LugarNoCabecalho.Provider value={{ elemento: lugarDaBarra }}>
          <Suspense key={montagem} fallback={<div className="min-h-screen" />}>
            <Outlet />
          </Suspense>
        </LugarNoCabecalho.Provider>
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
