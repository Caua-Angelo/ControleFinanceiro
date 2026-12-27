import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { Entrada } from "../Components/Entrada";
import { ExemploCalendario, ExemploFatura, ExemploInvestimentos, ExemploLimites, ExemploMetas, ParteDoExemplo } from "../Components/ExemplosDoOctapod";
import { FundoAurora } from "../Components/FundoAurora";
import { IconeAlvo, IconeBandeira, IconeCalendario, IconeFatura, IconeGrafico } from "../Components/IconesSecao";
import { ItensQueAcendem } from "../Components/ItensQueAcendem";
import { Marca } from "../Components/Marca";
import { animacoesLigadas } from "../Utils/animacoes";
import { UMA_COLUNA, useTelaPequena } from "../Utils/useTelaPequena";
import { useTitulo } from "../Utils/useTitulo";

const TEMPO_DE_CADA_ASSUNTO = 4000;

const ASSUNTOS = [
  { id: "calendario", icone: <IconeCalendario />, titulo: "Calendário", descricao: "Cada lançamento no dia em que acontece.", parte: "Calendário de lançamentos", Exemplo: ExemploCalendario },
  { id: "fatura", icone: <IconeFatura />, titulo: "Fatura do cartão", descricao: "As compras do mês, com as parcelas.", parte: "Fatura do mês", Exemplo: ExemploFatura },
  { id: "limites", icone: <IconeAlvo />, titulo: "Limites de gasto", descricao: "Um teto para o mês ou por categoria.", parte: "Limites de gasto", Exemplo: ExemploLimites },
  { id: "metas", icone: <IconeBandeira />, titulo: "Metas", descricao: "O que sobra no mês entra sozinho.", parte: "Metas", Exemplo: ExemploMetas },
  { id: "investimentos", icone: <IconeGrafico />, titulo: "Investimentos", descricao: "Proventos recebidos e a receber.", parte: "Proventos por mês", Exemplo: ExemploInvestimentos },
];

const BOTAO = "rounded-lg px-3 py-2 text-sm font-semibold text-white transition focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60 sm:px-4";

/** Apresentação do Octapod para quem ainda não tem conta. Os dados são inventados e nada é pedido à API. */
export function ConhecaPage() {
  useTitulo("Conheça");
  const [escolhido, setEscolhido] = useState(ASSUNTOS[0].id);
  const [pausado, setPausado] = useState(false);
  const umaColuna = useTelaPequena(UMA_COLUNA);
  const partes = useRef<Record<string, HTMLElement | null>>({});
  const comConta = localStorage.getItem("token") !== null;

  // No celular a lista e o exemplo não cabem juntos na tela, e a troca aconteceria sem ninguém ver.
  const podeTrocar = !umaColuna && animacoesLigadas();
  const trocando = podeTrocar && !pausado;

  useEffect(() => {
    if (!trocando) return;
    const espera = setTimeout(() => {
      const atual = ASSUNTOS.findIndex(({ id }) => id === escolhido);
      setEscolhido(ASSUNTOS[(atual + 1) % ASSUNTOS.length].id);
    }, TEMPO_DE_CADA_ASSUNTO);
    return () => clearTimeout(espera);
  }, [trocando, escolhido]);

  function escolher(id: string) {
    setEscolhido(id);
    setPausado(true);
    if (umaColuna) partes.current[id]?.scrollIntoView({ block: "center", behavior: animacoesLigadas() ? "smooth" : "auto" });
  }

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

      <main className="mx-auto grid w-full max-w-[1240px] flex-1 gap-10 px-4 py-10 lg:grid-cols-[1fr_1.25fr] lg:items-center lg:gap-14 lg:px-8">
        <Entrada>
          <h1 className="text-3xl font-bold leading-[1.1] tracking-tight text-white sm:text-[40px]">Tudo do seu mês, num lugar só.</h1>
          <p className="mb-7 mt-4 text-lg text-white">Escolha um assunto e veja onde ele aparece no Octapod.</p>
          <ItensQueAcendem sobreOFundo itens={ASSUNTOS} escolhido={escolhido} onEscolher={escolher} />
          {podeTrocar && (
            <button
              type="button"
              onClick={() => setPausado((atual) => !atual)}
              className="mt-4 rounded-lg border border-white/20 bg-abismo/50 px-3 py-1.5 text-sm font-semibold text-white transition hover:bg-abismo/70 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60"
            >
              {pausado ? "Continuar a troca automática" : "Pausar a troca automática"}
            </button>
          )}
        </Entrada>

        <Entrada>
          <div className="overflow-hidden rounded-2xl border border-borda bg-superficie shadow-2xl shadow-abismo/50">
            <div className="border-b border-borda px-5 py-3 text-sm font-semibold text-texto">Exemplo com dados inventados</div>
            <div className="space-y-1.5 p-3">
              {ASSUNTOS.map(({ id, parte, Exemplo }) => (
                <ParteDoExemplo
                  key={id}
                  nivel="h2"
                  titulo={parte}
                  acesa={id === escolhido}
                  ref={(elemento) => {
                    partes.current[id] = elemento;
                  }}
                >
                  <Exemplo />
                </ParteDoExemplo>
              ))}
            </div>
          </div>
        </Entrada>
      </main>

      <footer className="pb-6 text-center text-sm">
        <Link to="/privacidade" className="alvo-toque text-white underline">
          Política de privacidade
        </Link>
      </footer>
    </div>
  );
}
