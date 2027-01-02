import { useTitulo } from "../Utils/useTitulo";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import dayjs from "dayjs";
import toast from "react-hot-toast";

import { Entrada } from "../Components/Entrada";
import { BotaoVoltar } from "../Components/BotaoVoltar";
import { FalhaAoCarregar } from "../Components/FalhaAoCarregar";
import { Pagina } from "../Components/Pagina";
import { ValorAnimado } from "../Components/ValorAnimado";
import { Informacao } from "../Components/Informacao";
import { consultarCartoes } from "../Services/CartaoService";
import { consultarCategoria } from "../Services/CategoriaService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { listarTransacoes } from "../Services/TransacaoService";
import { getUsuarioLogado } from "../Services/UsuarioService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { baixarArquivo } from "../Utils/baixarArquivo";
import { formatarValor } from "../Utils/formatarValor";
import { guardarDesmarcados, lerDesmarcados } from "../Utils/gastosDesmarcados";
import {
  anoInicial,
  anosDoImposto,
  avisoDaCompra,
  avisosDoImposto,
  gastosMarcados,
  juntarGastosIguais,
  montarResumoImposto,
  periodoDosGastos,
  type GastoDedutivel,
} from "../Utils/impostoDeRenda";
import type { DadosDoResumo } from "../Utils/relatorio";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";

const CLASSE_BOTAO = "h-11 rounded-xl px-4 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";

interface Conta {
  usuarioId: number;
  dados: DadosDoResumo;
  categorias: CategoriaResponse[];
}

/** Proventos, vendas e gastos dedutíveis de um ano, para preencher e conferir a declaração. */
export function ImpostoDeRenda() {
  useTitulo("Imposto de renda");
  const [conta, setConta] = useState<Conta | null>(null);
  const [falhou, setFalhou] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let ativo = true;
    // Se uma consulta falha, nada é mostrado: um total incompleto iria parar na declaração.
    Promise.all([getUsuarioLogado(), listarTransacoes(), listarComprasParceladas(), consultarCartoes(), consultarCategoria()]).then(
      ([usuario, transacoes, compras, cartoes, categorias]) =>
        ativo && setConta({ usuarioId: usuario.id, dados: { transacoes, compras, cartoes }, categorias }),
      (error) => {
        console.error(error);
        if (ativo) setFalhou(true);
      },
    );
    return () => {
      ativo = false;
    };
  }, [tentativa]);

  if (conta && anosDoImposto(conta.dados).length > 0) return <Resumo {...conta} />;

  return (
    <Pagina className={conta || falhou ? "" : "min-h-screen"}>
      <BotaoVoltar seNaoHouver="/" />
      <Entrada>
        <section>
          <h1 className="text-texto text-xl font-bold tracking-tight sm:text-2xl">Imposto de renda</h1>
          {falhou ? (
            <FalhaAoCarregar
              className="mt-2"
              mensagem="Não foi possível carregar todas as transações."
              onTentar={() => {
                setFalhou(false);
                setTentativa(tentativa + 1);
              }}
            />
          ) : (
            <p role="status" className="mt-2 text-sm text-texto-suave">
              {conta ? "Ainda não há transações para resumir." : "Carregando..."}
            </p>
          )}
        </section>
      </Entrada>
    </Pagina>
  );
}

function Resumo({ usuarioId, dados, categorias }: Conta) {
  const { oculto } = useValoresVisiveis();
  const anos = useMemo(() => anosDoImposto(dados), [dados]);
  const [ano, setAno] = useState(() => anoInicial(anos, dayjs()));
  const [desmarcados, setDesmarcados] = useState(() => lerDesmarcados(usuarioId));
  const [gerando, setGerando] = useState(false);

  const resumo = useMemo(() => montarResumoImposto(dados, categorias, ano), [dados, categorias, ano]);
  const { saude, educacao, total } = gastosMarcados(resumo.gastos, desmarcados);
  const avisos = avisosDoImposto(resumo);
  const { proventos, vendas } = resumo;
  // A declaração é em reais, qualquer que seja a moeda da conta.
  const dinheiro = (valor: number) => formatarValor(valor, { oculto, moeda: "BRL" });

  function marcar(gastos: GastoDedutivel[], marcado: boolean) {
    const novos = new Set(desmarcados);
    for (const { chave } of gastos) {
      if (marcado) novos.delete(chave);
      else novos.add(chave);
    }
    setDesmarcados(novos);
    guardarDesmarcados(usuarioId, novos);
  }

  async function baixar(formato: "xlsx" | "pdf") {
    try {
      setGerando(true);
      // Os pacotes de Excel e PDF são grandes. Só são carregados quando alguém baixa um arquivo.
      const arquivo =
        formato === "xlsx"
          ? await (await import("../Utils/impostoExcel")).gerarImpostoExcel(resumo, desmarcados)
          : (await import("../Utils/impostoPdf")).gerarImpostoPdf(resumo, desmarcados);
      baixarArquivo(arquivo, `octapod-imposto-de-renda-${ano}.${formato}`);
      toast.success("Arquivo gerado.");
    } catch (error) {
      console.error(error);
      toast.error("Não foi possível gerar o arquivo. Tente de novo.");
    } finally {
      setGerando(false);
    }
  }

  const gastosDo = (grupo: GastoDedutivel["grupo"]) =>
    juntarGastosIguais(resumo.gastos.filter((gasto) => gasto.grupo === grupo)).map((iguais) => {
      const propriedades = { desmarcados, dinheiro, onMarcar: marcar };
      return iguais.length === 1 ? (
        <Gasto key={iguais[0].chave} gasto={iguais[0]} {...propriedades} />
      ) : (
        <GastosIguais key={iguais[0].chave} gastos={iguais} {...propriedades} />
      );
    });

  return (
    <Pagina>
      <BotaoVoltar seNaoHouver="/" />
      <Entrada>
        <section>
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="flex items-center gap-1 text-texto-suave">
                <h1 className="text-texto text-xl font-bold tracking-tight sm:text-2xl">Imposto de renda</h1>
                <Informacao sobre="este resumo">
                  O que você recebeu, vendeu e gastou em {ano}. {avisos.geral} {avisos.limites}
                </Informacao>
              </div>
              <p className="mt-0.5 text-sm text-texto-suave">Declaração de {Number(ano) + 1}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <select
                aria-label="Ano"
                value={ano}
                onChange={(e) => setAno(e.target.value)}
                className="h-11 rounded-xl border border-borda bg-superficie px-3 text-sm font-semibold text-texto outline-none transition focus:border-tinta focus-visible:ring-4 focus-visible:ring-tinta"
              >
                {anos.map((opcao) => (
                  <option key={opcao} value={opcao}>
                    {opcao}
                  </option>
                ))}
              </select>
              <button type="button" disabled={gerando} onClick={() => baixar("xlsx")} className={`${CLASSE_BOTAO} botao-contorno border border-borda text-texto hover:bg-espuma`}>
                Baixar Excel
              </button>
              <button type="button" disabled={gerando} onClick={() => baixar("pdf")} className={`${CLASSE_BOTAO} botao-cheio bg-tinta text-white hover:bg-tinta-escura`}>
                Baixar PDF
              </button>
            </div>
          </div>
          {oculto && <Alerta>Os valores estão escondidos na tela, mas aparecem no arquivo.</Alerta>}
        </section>
      </Entrada>

      <div className="mt-10 grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex min-w-0 flex-col gap-10">
          <Card titulo="Proventos" total={proventos.total} cor="text-receita" explicacao={avisos.proventos}>
            <Lista vazia="Nenhum provento neste ano.">
              {proventos.ativos.map((ativo) => (
                <Linha key={ativo.nome} nome={ativo.nome} valor={dinheiro(ativo.valor)}>
                  {ativo.pagamentos} {ativo.pagamentos === 1 ? "pagamento" : "pagamentos"}
                </Linha>
              ))}
            </Lista>
          </Card>

          <Card titulo="Vendas" total={vendas.total} cor="text-texto" explicacao={`Valor vendido, não o lucro. Receitas da categoria Vendas. ${avisos.vendas}`}>
            {vendas.acimaDoLimite && <Alerta>{avisos.vendasNoAno}</Alerta>}
            <Lista vazia="Nenhuma venda neste ano.">
              {vendas.meses.map((mes) => (
                <Linha key={mes.nome} nome={mes.nome} valor={dinheiro(mes.total)}>
                  {[...new Set(mes.itens.map((item) => item.descricao))].join(", ")}
                  {mes.acimaDoLimite && <span className="mt-1 block font-semibold text-despesa">{avisos.vendasNoMes}</span>}
                </Linha>
              ))}
            </Lista>
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-10">
          <Card
            titulo="Gastos que podem diminuir o imposto"
            total={total}
            cor="text-despesa"
            explicacao={`São as despesas dedutíveis. Desmarque o que não diminui o imposto, como remédio de farmácia e curso livre. ${avisos.gastos}`}
          >
            <Subtitulo nome="Saúde · sem limite de desconto" total={dinheiro(saude)} />
            <Lista vazia="Nenhum gasto de Saúde neste ano.">{gastosDo("Saúde")}</Lista>
            <Subtitulo nome={`Educação · ${avisos.educacao}`} total={dinheiro(educacao)} />
            <Lista vazia="Nenhum gasto de Educação neste ano.">{gastosDo("Educação")}</Lista>
            {educacao > resumo.limites.educacao && <Alerta>{avisos.educacaoAcima}</Alerta>}
          </Card>

          <Card titulo="Outros valores do ano" explicacao="Compare com os informes que a empresa e o banco enviam.">
            <Lista>
              {resumo.outros.map(({ nome, valor }) => (
                <Linha key={nome} nome={nome} valor={dinheiro(valor)} explicacao={nome === "Salário" ? avisos.salario : undefined} />
              ))}
            </Lista>
          </Card>
        </div>
      </div>
    </Pagina>
  );
}

function Card({ titulo, total, cor, explicacao, children }: { titulo: string; total?: number; cor?: string; explicacao: string; children: ReactNode }) {
  const { oculto } = useValoresVisiveis();
  return (
    <Entrada>
      <section aria-label={titulo}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-3">
          <div className="flex items-center gap-1 text-texto-suave">
            <h2 className="text-texto text-lg font-bold tracking-tight">{titulo}</h2>
            <Informacao sobre={titulo}>{explicacao}</Informacao>
          </div>
          {total !== undefined && (
            <p data-testid="total" className={`whitespace-nowrap text-xl font-bold tabular-nums tracking-tight ${cor}`}>
              <ValorAnimado valor={total} oculto={oculto} moeda="BRL" />
            </p>
          )}
        </div>
        <div className="mb-3" />
        {children}
      </section>
    </Entrada>
  );
}

function Subtitulo({ nome, total }: { nome: string; total: string }) {
  return (
    <div className="mt-4 flex items-baseline justify-between gap-3 pb-2 text-sm font-bold text-texto">
      <h3>{nome}</h3>
      <span className="whitespace-nowrap tabular-nums">{total}</span>
    </div>
  );
}

function Lista({ vazia, children }: { vazia?: string; children: ReactNode[] }) {
  if (children.length === 0) return <p className="border-t border-borda py-3 text-sm text-texto-suave">{vazia}</p>;
  return <ul>{children}</ul>;
}

const CLASSE_LINHA = "flex items-center justify-between gap-3 border-t border-borda py-2.5 text-sm text-texto";

function Linha({ nome, valor, explicacao, children }: { nome: string; valor: string; explicacao?: string; children?: ReactNode }) {
  return (
    <li className={CLASSE_LINHA}>
      <div className="min-w-0">
        <div className="flex items-center gap-1">
          <p className="wrap-anywhere">{nome}</p>
          {explicacao && <Informacao sobre={nome}>{explicacao}</Informacao>}
        </div>
        {children && <div className="wrap-anywhere text-xs text-texto-suave">{children}</div>}
      </div>
      <span className="whitespace-nowrap font-bold tabular-nums">{valor}</span>
    </li>
  );
}

interface MarcasDosGastos {
  desmarcados: ReadonlySet<string>;
  dinheiro: (valor: number) => string;
  onMarcar: (gastos: GastoDedutivel[], marcado: boolean) => void;
}

const CLASSE_MARCA = "h-5 w-5 shrink-0 accent-tinta";

function GastosIguais({ gastos, ...marcas }: { gastos: GastoDedutivel[] } & MarcasDosGastos) {
  // Com aviso em algum gasto o grupo já vem aberto, para o aviso não ficar escondido.
  const [aberto, setAberto] = useState(() => gastos.some(avisoDaCompra));
  const { marcados, total } = gastosMarcados(gastos, marcas.desmarcados);
  const parcial = marcados.length > 0 && marcados.length < gastos.length;
  const nome = gastos[0].descricao.trim();
  return (
    <li>
      <div className={CLASSE_LINHA}>
        <div className="flex min-w-0 items-center gap-3">
          <input
            type="checkbox"
            aria-label={`${nome}, ${periodoDosGastos(gastos)}`}
            checked={marcados.length === gastos.length}
            ref={(marca) => {
              if (marca) marca.indeterminate = parcial;
            }}
            onChange={(e) => marcas.onMarcar(gastos, e.target.checked)}
            className={CLASSE_MARCA}
          />
          <div className="min-w-0">
            <p className="wrap-anywhere">{nome}</p>
            <p className="text-xs text-texto-suave">
              {periodoDosGastos(gastos)}
              {parcial && ` · ${marcados.length} marcados`}
            </p>
            <button
              type="button"
              aria-expanded={aberto}
              aria-label={`${aberto ? "Esconder" : "Ver um por um"}: ${nome}`}
              onClick={() => setAberto(!aberto)}
              className="alvo-toque min-h-6 text-xs font-semibold text-tinta hover:underline"
            >
              {aberto ? "Esconder" : "Ver um por um"}
            </button>
          </div>
        </div>
        <span className={`whitespace-nowrap tabular-nums ${marcados.length ? "font-bold" : "text-texto-suave line-through"}`}>
          {marcas.dinheiro(marcados.length ? total : gastosMarcados(gastos, new Set()).total)}
        </span>
      </div>
      {aberto && (
        <ul className="ml-8">
          {gastos.map((gasto) => (
            <Gasto key={gasto.chave} gasto={gasto} {...marcas} />
          ))}
        </ul>
      )}
    </li>
  );
}

function Gasto({ gasto, desmarcados, dinheiro, onMarcar }: { gasto: GastoDedutivel } & MarcasDosGastos) {
  const marcado = !desmarcados.has(gasto.chave);
  const aviso = avisoDaCompra(gasto);
  return (
    <li>
      <label className={`${CLASSE_LINHA} cursor-pointer`}>
        <span className="flex min-w-0 items-center gap-3">
          <input type="checkbox" checked={marcado} onChange={() => onMarcar([gasto], !marcado)} className={CLASSE_MARCA} />
          <span className="min-w-0">
            <span className="block wrap-anywhere">{gasto.descricao}</span>
            <span className="block text-xs text-texto-suave">{[dayjs(gasto.data).format("DD/MM/YYYY"), gasto.cartao, gasto.valor < 0 && "Devolução"].filter(Boolean).join(" · ")}</span>
            {aviso && <span className="mt-1 block text-xs font-semibold text-despesa">{aviso}</span>}
          </span>
        </span>
        <span className={`whitespace-nowrap tabular-nums ${marcado ? "font-bold" : "text-texto-suave line-through"}`}>{dinheiro(gasto.valor)}</span>
      </label>
    </li>
  );
}

function Alerta({ children }: { children: ReactNode }) {
  return <p className="my-3 rounded-xl bg-aviso-fundo px-3.5 py-2.5 text-sm text-aviso">{children}</p>;
}
