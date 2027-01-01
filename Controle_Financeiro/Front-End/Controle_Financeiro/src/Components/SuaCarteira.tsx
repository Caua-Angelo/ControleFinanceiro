import { useState, type ReactNode } from "react";
import dayjs from "dayjs";

import { enderecoDoLogo } from "../Services/CotacaoService";
import type { AtivoDaCarteira, Carteira } from "../Utils/carteira";
import { formatarValor, PERCENTUAL_OCULTO } from "../Utils/formatarValor";
import type { Cotacoes } from "../Utils/useCotacoes";
import { Entrada } from "./Entrada";
import { Informacao } from "./Informacao";
import { ValorAnimado } from "./ValorAnimado";

const VARIACAO = "O preço atual comparado com o preço médio que você pagou. Não conta proventos nem vendas.";
const RENTABILIDADE = "Tudo o que você ganhou ou perdeu com os ativos que tem hoje, em % do que pagou por eles. Soma a variação do preço, os proventos recebidos e o lucro das vendas.";
const PROVENTOS = "Quanto os proventos dos últimos 12 meses renderam, em % da média que você tinha investida neles.";

const COLUNAS = [
  { campo: "nome", nome: "Ativo" },
  { campo: "quantidade", nome: "Quantidade" },
  { campo: "precoMedio", nome: "Preço médio" },
  { campo: "precoAtual", nome: "Preço atual" },
  { campo: "variacao", nome: "Variação" },
  { campo: "rentabilidade", nome: "Rentabilidade" },
  { campo: "proventos", nome: "Proventos recebidos" },
  { campo: "saldo", nome: "Saldo" },
  { campo: "parte", nome: "% da carteira" },
] as const;

interface Ordem {
  campo: (typeof COLUNAS)[number]["campo"];
  desce: boolean;
}

/** Quem não tem o valor fica sempre no fim. */
function ordenar(ativos: AtivoDaCarteira[], { campo, desce }: Ordem) {
  return [...ativos].sort((a, b) => {
    const [x, y] = [a[campo], b[campo]];
    if (x === null || y === null) return Number(x === null) - Number(y === null);
    const diferenca = typeof x === "string" ? x.localeCompare(String(y), "pt-BR") : x - Number(y);
    return desce ? -diferenca : diferenca;
  });
}

const numero = (valor: number) => valor.toLocaleString("pt-BR", { maximumFractionDigits: 8 });
const porcento = (valor: number) => `${valor.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).replace("-", "−")}%`;

function Selo({ valor, oculto, colorido }: { valor: number | null; oculto: boolean; colorido?: boolean }) {
  if (valor === null) return "–";
  if (oculto) return PERCENTUAL_OCULTO;
  const caiu = valor < 0;
  const letra = caiu ? "text-resumo-despesa" : "text-resumo-receita";
  const cor = !colorido ? "bg-espuma text-texto" : caiu ? "bg-resumo-despesa/10 text-resumo-despesa" : "bg-resumo-receita/10 text-resumo-receita";
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg px-1.5 py-0.5 font-semibold whitespace-nowrap tabular-nums sm:gap-1.5 sm:px-2 ${cor}`}>
      {porcento(valor)}
      <svg aria-hidden="true" viewBox="0 0 8 6" className={`h-1.5 w-2 fill-current ${letra} ${caiu ? "rotate-180" : ""}`}>
        <path d="M4 0l4 6H0z" />
      </svg>
    </span>
  );
}

function Logo({ codigo, temLogo }: { codigo: string; temLogo: boolean }) {
  const [falhou, setFalhou] = useState(false);
  if (temLogo && !falhou) return <img src={enderecoDoLogo(codigo)} alt="" width={36} height={36} loading="lazy" onError={() => setFalhou(true)} className="size-9 shrink-0 rounded-lg" />;
  return (
    <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-espuma text-xs font-bold text-texto">
      {codigo.slice(0, 2)}
    </span>
  );
}

const lista = (nomes: string[]) => new Intl.ListFormat("pt-BR").format(nomes);

/** Por que algum ativo está sem o preço de hoje. Fica num "i" ao lado da hora dos preços. */
function explicarPrecos({ ativos }: Carteira, { situacao, precos }: Cotacoes): string[] {
  if (situacao === "outra-moeda") return ["Os preços da bolsa são em real. Como a sua conta usa outra moeda, a carteira mostra o valor pago."];
  if (situacao !== "prontas") return [];
  const semPreco = ativos.filter(({ codigo }) => !Object.hasOwn(precos, codigo)).map(({ nome }) => nome);
  const semQuantidade = ativos.filter(({ codigo, quantidade }) => quantidade === null && Object.hasOwn(precos, codigo)).map(({ nome }) => nome);
  return [
    "Preços da bolsa, com até 30 minutos de atraso.",
    ...(semPreco.length > 0 ? [`Sem preço atual, contando pelo valor pago: ${lista(semPreco)}.`] : []),
    ...(semQuantidade.length > 0 ? [`Falta a quantidade em alguma compra ou venda, contando pelo valor pago: ${lista(semQuantidade)}.`] : []),
  ];
}

function quandoForam({ situacao, buscadosEm }: Cotacoes) {
  if (situacao === "buscando") return "Buscando preços...";
  if (situacao === "falhou") return "Os preços não carregaram. Valores pagos.";
  if (situacao === "outra-moeda") return "Valores pagos";
  return `Preços de ${dayjs(buscadosEm).format("DD/MM, HH:mm")}`;
}

interface SuaCarteiraProps {
  carteira: Carteira;
  cotacoes: Cotacoes;
  /** Nula quando a conta não tem histórico para calcular. */
  taxaDosProventos: number | null;
  oculto: boolean;
}

/** Os ativos que a pessoa tem hoje: tabela no computador, lista no celular. */
export function SuaCarteira({ carteira, cotacoes, taxaDosProventos, oculto }: SuaCarteiraProps) {
  const [ordem, setOrdem] = useState<Ordem>({ campo: "saldo", desce: true });
  const ativos = ordenar(carteira.ativos, ordem);
  const explicacao = explicarPrecos(carteira, cotacoes);

  const dinheiro = (valor: number | null) => (valor === null ? "–" : formatarValor(valor, { oculto }));
  const quantidade = (valor: number | null) => (valor === null ? "–" : oculto ? "••" : numero(valor));
  const parte = (valor: number) => (oculto ? PERCENTUAL_OCULTO : porcento(valor));
  const logo = (ativo: AtivoDaCarteira) => <Logo codigo={ativo.codigo} temLogo={Object.hasOwn(cotacoes.precos, ativo.codigo) && !cotacoes.semLogo.includes(ativo.codigo)} />;

  const resumo: { nome: string; valor: ReactNode; explicacao?: string }[] = [
    { nome: "Ativos", valor: carteira.ativos.length },
    { nome: "Valor total", valor: <ValorAnimado valor={carteira.total} oculto={oculto} /> },
    { nome: "Variação", valor: <Selo valor={carteira.variacao} oculto={oculto} />, explicacao: VARIACAO },
    { nome: "Rentabilidade", valor: <Selo valor={carteira.rentabilidade} oculto={oculto} colorido />, explicacao: RENTABILIDADE },
    {
      nome: "Proventos em 12 meses",
      valor: taxaDosProventos === null ? "–" : oculto ? PERCENTUAL_OCULTO : `${taxaDosProventos.toLocaleString("pt-BR", { minimumFractionDigits: 1 })}%`,
      explicacao: PROVENTOS,
    },
  ];

  return (
    <Entrada>
      <section data-testid="sua-carteira" className="rounded-2xl bg-superficie p-5 shadow-lg shadow-abismo/25 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-4">
          <div>
            <h2 className="titulo-degrade text-lg font-bold">Sua carteira</h2>
            <p className="flex items-center gap-1 text-sm text-texto-suave">
              {quandoForam(cotacoes)}
              {explicacao.length > 0 && (
                <Informacao sobre="os preços">
                  {explicacao.map((frase) => (
                    <span key={frase} className="block not-first:mt-2">
                      {frase}
                    </span>
                  ))}
                </Informacao>
              )}
            </p>
          </div>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 max-sm:w-full sm:flex sm:flex-wrap sm:gap-x-8">
            {resumo.map(({ nome, valor, explicacao: texto }) => (
              <div key={nome} className="sm:text-right">
                <dt className="flex items-center gap-1 text-sm text-texto-suave sm:justify-end">
                  {nome}
                  {texto && <Informacao sobre={nome}>{texto}</Informacao>}
                </dt>
                <dd className="mt-0.5 text-lg font-bold tabular-nums text-texto">{valor}</dd>
              </div>
            ))}
          </dl>
        </div>

        <table className="mt-5 w-full text-sm text-texto max-xl:hidden">
          <thead>
            <tr className="bg-espuma/50 text-right">
              {COLUNAS.map(({ campo, nome }) => {
                const ativa = ordem.campo === campo;
                return (
                  <th key={campo} scope="col" aria-sort={ativa ? (ordem.desce ? "descending" : "ascending") : undefined} className="font-medium first:rounded-l-lg first:text-left last:rounded-r-lg">
                    <button
                      type="button"
                      onClick={() => setOrdem({ campo, desce: ativa ? !ordem.desce : campo !== "nome" })}
                      className={`min-h-10 rounded-lg px-2 whitespace-nowrap hover:text-texto focus:outline-none focus-visible:ring-2 focus-visible:ring-barra-tinta ${ativa ? "text-texto" : "text-texto-suave"}`}
                    >
                      {nome}
                      <span aria-hidden="true" className="ml-1">
                        {ativa ? (ordem.desce ? "↓" : "↑") : "↕"}
                      </span>
                    </button>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {ativos.map((ativo) => (
              <tr key={ativo.codigo} className="border-b border-borda/50 text-right tabular-nums last:border-0 [&>*]:px-2 [&>*]:py-2.5">
                <th scope="row" className="font-semibold">
                  <span className="flex items-center gap-3 text-left wrap-anywhere">
                    {logo(ativo)}
                    {ativo.nome}
                  </span>
                </th>
                <td>{quantidade(ativo.quantidade)}</td>
                <td>{dinheiro(ativo.precoMedio)}</td>
                <td>{dinheiro(ativo.precoAtual)}</td>
                <td>
                  <Selo valor={ativo.variacao} oculto={oculto} />
                </td>
                <td>
                  <Selo valor={ativo.rentabilidade} oculto={oculto} colorido />
                </td>
                <td>{ativo.proventos > 0 ? dinheiro(ativo.proventos) : "–"}</td>
                <td className="font-semibold">{dinheiro(ativo.saldo)}</td>
                <td>{parte(ativo.parte)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <ul className="mt-4 text-sm text-texto xl:hidden">
          {ativos.map((ativo) => (
            <li key={ativo.codigo} className="flex gap-3 border-t border-borda/50 py-3 tabular-nums">
              {logo(ativo)}
              <div className="min-w-0 flex-1">
                <div className="flex justify-between gap-3 font-semibold">
                  <span className="wrap-anywhere">{ativo.nome}</span>
                  <span className="shrink-0">{dinheiro(ativo.saldo)}</span>
                </div>
                <div className="flex justify-between gap-3 text-texto-suave">
                  <span>{ativo.quantidade !== null && `${quantidade(ativo.quantidade)} a ${dinheiro(ativo.precoMedio)}`}</span>
                  <span>{parte(ativo.parte)}</span>
                </div>
                {ativo.variacao !== null && (
                  <dl className="mt-2 grid grid-cols-[1fr_auto_auto] gap-x-2 sm:max-w-md sm:gap-x-8 [&_dd]:mt-0.5 [&_dt]:text-xs [&_dt]:text-texto-suave">
                    <div>
                      <dt>Preço atual</dt>
                      <dd>{dinheiro(ativo.precoAtual)}</dd>
                    </div>
                    <div>
                      <dt>Variação</dt>
                      <dd>
                        <Selo valor={ativo.variacao} oculto={oculto} />
                      </dd>
                    </div>
                    <div>
                      <dt>Rentabilidade</dt>
                      <dd>
                        <Selo valor={ativo.rentabilidade} oculto={oculto} colorido />
                      </dd>
                    </div>
                  </dl>
                )}
                {ativo.proventos > 0 && <p className="mt-1.5 text-texto-suave">Proventos recebidos: {dinheiro(ativo.proventos)}</p>}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </Entrada>
  );
}
