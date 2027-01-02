import { Link, Outlet, useLocation } from "react-router-dom";
import { Suspense, useEffect, useState } from "react";

import { AbasEmLinks } from "./AbasEmLinks";
import { BotaoOcultarValores } from "./BotaoOcultarValores";
import { BotaoTema } from "./BotaoTema";
import { FundoOndas } from "./FundoOndas";
import { Marca } from "./Marca";
import { MenuDeBaixo } from "./MenuDeBaixo";
import { MenuSuspenso } from "./MenuSuspenso";
import { getUsuarioLogado } from "../Services/UsuarioService";
import { NOME_MARCA } from "../theme/marca";
import { iniciais } from "../Utils/iniciais";
import { sincronizarTema } from "../Utils/temaDaConta";
import { sincronizarMoeda } from "../Utils/moedaDaConta";
import { useEhDono } from "../Utils/useEhDono";
import { limparSessao } from "../Utils/sessao";
import { enviarExclusaoPendente } from "../Utils/exclusaoComDesfazer";
import { useLembrarMeses } from "../Utils/enderecoDasAbas";
import { useTelaPequena } from "../Utils/useTelaPequena";
import { LugarNoCabecalho } from "../Utils/lugarNoCabecalho";

export default function Layout() {
  const [nome, setNome] = useState("");
  // Onde o Resumo põe as abas, para elas ficarem na mesma faixa do logo.
  const [lugarDaBarra, setLugarDaBarra] = useState<HTMLDivElement | null>(null);
  const ehDono = useEhDono();
  const celular = useTelaPequena();
  useLembrarMeses();
  const noResumo = useLocation().pathname === "/";

  // Quando a moeda da conta é outra que a deste navegador, a tela é montada de novo, para os valores trocarem de símbolo.
  const [montagem, setMontagem] = useState(0);

  useEffect(() => {
    void sincronizarTema();
    void sincronizarMoeda().then((mudou) => {
      if (mudou) setMontagem((n) => n + 1);
    });
  }, []);

  // As iniciais do botão da conta. Se a consulta falhar, fica o desenho de uma pessoa.
  useEffect(() => {
    let saiu = false;
    async function buscarNome() {
      try {
        const usuario = await getUsuarioLogado();
        if (!saiu) setNome(usuario.nome);
      } catch {
        // O menu funciona sem o nome.
      }
    }
    void buscarNome();
    return () => {
      saiu = true;
    };
  }, []);

  async function logout() {
    // A exclusão que esperava o "Desfazer" vai antes de o login sumir.
    await enviarExclusaoPendente();
    limparSessao();
    window.location.href = "/login";
  }

  return (
    <div className="relative isolate min-h-screen w-full flex flex-col bg-oceano max-sm:pb-[calc(4.5rem+env(safe-area-inset-bottom))]">
      <a
        href="#conteudo"
        className="sr-only text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-60 focus:rounded-lg focus:bg-superficie focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-texto"
      >
        Pular para o conteúdo
      </a>
      {/* Discreto, para o conteúdo aparecer mais que o fundo. */}
      <div className="absolute inset-0 -z-10 opacity-40">
        <FundoOndas />
      </div>
      {/*
        Cabeçalho. As abas ficam na mesma linha a partir de 1280px e embaixo do logo antes disso; no celular, no menu de baixo.
        Abaixo de 1280px, ele rola junto com a página, para não tomar a tela.
        A FaixaDoMes para logo abaixo dele, então a altura (68px) precisa ser a mesma lá.
      */}
      <header data-testid="cabecalho" className="relative z-50 bg-abismo shadow-md xl:sticky xl:top-0 xl:h-17">
        <nav className="px-4 py-3 md:px-8 xl:flex xl:h-full xl:flex-col xl:justify-center xl:py-0">
          <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <Link to="/" className="order-1 shrink-0 text-white">
              <Marca />
            </Link>

            {/* O Resumo põe aqui as próprias abas; as outras telas mostram links para elas. */}
            <div ref={setLugarDaBarra} data-testid="lugar-da-barra" className="order-3 basis-full empty:hidden xl:order-2 xl:min-w-0 xl:flex-1 xl:basis-auto">
              {!noResumo && !celular && <AbasEmLinks />}
            </div>

            <div className="order-2 flex items-center gap-2 xl:order-3">
              <BotaoOcultarValores />
              <BotaoTema />
              <div data-tema="escuro">
                <MenuSuspenso
                  rotulo="Sua conta"
                  classeDoBotao="botao-cheio flex size-9 items-center justify-center rounded-full bg-tinta text-xs font-bold text-white transition hover:bg-tinta-escura"
                  itens={[{ rotulo: "Perfil", para: "/perfil" }, { rotulo: "Contato", para: "/contato" }, ...(ehDono ? [{ rotulo: "Usuários", para: "/usuarios" }, { rotulo: "Versão", para: "/versao" }] : []), { rotulo: "Sair", onAbrir: () => void logout() }]}
                >
                  {iniciais(nome) ? (
                    <span aria-hidden="true">{iniciais(nome)}</span>
                  ) : (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="size-5">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6" />
                    </svg>
                  )}
                </MenuSuspenso>
              </div>
            </div>
          </div>
        </nav>
      </header>

      {/* Conteúdo */}
      <main id="conteudo" tabIndex={-1} className="flex-1 overflow-x-clip p-4 outline-none md:p-6">
        <LugarNoCabecalho.Provider value={{ elemento: lugarDaBarra }}>
          <Suspense key={montagem} fallback={<div className="min-h-screen" />}>
            <Outlet />
          </Suspense>
        </LugarNoCabecalho.Provider>
      </main>

      {/* Footer */}
      <footer className="flex min-h-10 flex-wrap items-center justify-center gap-x-4 text-sm text-white">
        <span>{NOME_MARCA}</span>
        <Link to="/contato" className="alvo-toque underline underline-offset-2">
          Contato
        </Link>
        <Link to="/privacidade" className="alvo-toque underline underline-offset-2">
          Política de privacidade
        </Link>
      </footer>
      {celular && <MenuDeBaixo />}
    </div>
  );
}
