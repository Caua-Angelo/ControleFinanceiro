import type { ReactNode, Ref } from "react";

import { IconeCategoria } from "./IconeCategoria";

// Pedaços da tela do Octapod com dados inventados, para mostrar o site a quem ainda não lançou nada.

interface ParteDoExemploProps {
  titulo: string;
  acesa: boolean;
  /** h2 numa página, h3 dentro de um card, que já tem título. */
  nivel?: "h2" | "h3";
  ref?: Ref<HTMLElement>;
  children: ReactNode;
}

/** Parte do exemplo que acende. As apagadas clareiam pela cor da letra, não por transparência, para continuarem legíveis. */
export function ParteDoExemplo({ titulo, acesa, nivel: Titulo = "h3", ref, children }: ParteDoExemploProps) {
  const luz = acesa
    ? "bg-superficie shadow-lg shadow-abismo/20 ring-2 ring-barra-tinta"
    : "[&_*]:text-texto-suave! [&_[data-cor]]:opacity-40 [&_[data-cor]]:grayscale";
  return (
    <section ref={ref} data-acesa={acesa} className={`scroll-my-24 rounded-xl p-3.5 transition ${luz}`}>
      <Titulo className="mb-2 text-sm font-bold text-texto">{titulo}</Titulo>
      {children}
    </section>
  );
}

const DIAS = [
  { dia: 5, nome: "Salário", cor: "text-receita" },
  { dia: 6, nome: "Aluguel", cor: "text-despesa" },
  { dia: 7, nome: "Selic", cor: "text-investimento" },
  { dia: 8, nome: "Luz", cor: "text-despesa" },
  { dia: 9 },
  { dia: 10, nome: "Fatura", cor: "text-despesa" },
  { dia: 11 },
];

/** Uma semana do calendário; no celular cabem só os quatro primeiros dias. */
export function ExemploCalendario() {
  return (
    <ul className="grid grid-cols-4 gap-1.5 text-xs font-bold text-texto sm:grid-cols-7">
      {DIAS.map(({ dia, nome, cor = "" }, i) => (
        <li key={dia} className={`h-14 rounded-lg border border-borda bg-superficie p-1.5 ${i > 3 ? "max-sm:hidden" : ""}`}>
          {dia}
          {nome && <span className={`mt-1 block font-semibold ${cor}`}>{nome}</span>}
        </li>
      ))}
    </ul>
  );
}

const COMPRAS = [
  { nome: "Supermercado", categoria: "Mercado", valor: "R$ 415,90" },
  { nome: "Restaurante japonês", categoria: "Restaurantes e delivery", valor: "R$ 142,00" },
  { nome: "Notebook, parcela 5 de 12", categoria: "Casa e eletrônicos", valor: "R$ 300,00" },
];

export function ExemploFatura() {
  return (
    <ul>
      {COMPRAS.map(({ nome, categoria, valor }) => (
        <li key={nome} className="flex items-center gap-3 py-1 text-sm text-texto">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-espuma">
            <IconeCategoria nome={categoria} className="size-4" />
          </span>
          <span className="min-w-0 flex-1 font-semibold">{nome}</span>
          <span className="shrink-0 font-bold tabular-nums">{valor}</span>
        </li>
      ))}
    </ul>
  );
}

function Progresso({ nome, valores, percentual, cor }: { nome: string; valores: string; percentual: number; cor: string }) {
  return (
    <div className="text-xs font-semibold text-texto">
      <div className="mb-2 flex flex-wrap justify-between gap-x-3">
        <span>{nome}</span>
        <span className="tabular-nums">{valores}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-borda" aria-hidden="true">
        <div data-cor className={`h-full rounded-full ${cor}`} style={{ width: `${percentual}%` }} />
      </div>
    </div>
  );
}

export const ExemploLimites = () => <Progresso nome="Mercado" valores="R$ 600 de R$ 1.000" percentual={60} cor="bg-barra-tinta" />;

export const ExemploMetas = () => <Progresso nome="Reserva de emergência" valores="R$ 6.000 de R$ 15.000" percentual={40} cor="bg-barra-receita" />;

const PROVENTOS = [30, 38, 34, 52, 47, 60, 58, 72, 80, 77, 90, 100];

export function ExemploInvestimentos() {
  return (
    <div role="img" aria-label="Gráfico de exemplo: os proventos crescem ao longo de doze meses" className="flex h-20 items-end gap-1.5 sm:gap-2">
      {PROVENTOS.map((altura, i) => (
        <div key={i} data-cor className="flex-1 rounded-t bg-barra-investimento" style={{ height: `${altura}%` }} />
      ))}
    </div>
  );
}

const TOTAIS = [
  { nome: "Receitas", valor: "R$ 6.200", cor: "text-texto" },
  { nome: "Despesas", valor: "R$ 3.300", cor: "text-despesa" },
  { nome: "Investimentos", valor: "R$ 700", cor: "text-investimento" },
  { nome: "Saldo final", valor: "R$ 2.200", cor: "text-receita" },
];

export function ExemploTotais() {
  return (
    <dl className="grid grid-cols-2 gap-2 xl:grid-cols-4">
      {TOTAIS.map(({ nome, valor, cor }) => (
        <div key={nome}>
          <dt className="text-xs text-texto-suave">{nome}</dt>
          <dd className={`text-base font-bold tabular-nums ${cor}`}>{valor}</dd>
        </div>
      ))}
    </dl>
  );
}
