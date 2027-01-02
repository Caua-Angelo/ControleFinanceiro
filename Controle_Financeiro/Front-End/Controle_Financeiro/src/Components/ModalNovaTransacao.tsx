import { useEffect, useState } from "react";
import dayjs from "dayjs";
import toast from "react-hot-toast";

import { criarTransacao, type TransacaoRequest } from "../Services/TransacaoService";
import { criarCompraParcelada } from "../Services/CompraParceladaService";
import { criarRecorrencia } from "../Services/RecorrenciaService";
import { consultarCategoria } from "../Services/CategoriaService";
import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import { VALOR_INVALIDO, lerValor } from "../Utils/lerValor";
import { formatarValor } from "../Utils/formatarValor";
import { mensagemErroApi, mensagemErroCarregar } from "../Utils/mensagemErroApi";
import { mesesFinais, resumoDaRepeticao } from "../Utils/recorrencia";
import { useDialogo } from "../Utils/useDialogo";
import { useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { valorParaCampo } from "../Utils/valorEmReais";

import { BotoesDaJanela } from "./BotoesDaJanela";
import { CampoValor } from "./CampoValor";
import { FalhaAoCarregar } from "./FalhaAoCarregar";
import { PerguntaDescartar } from "./PerguntaDescartar";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { lerQuantidade, QUANTIDADE_INVALIDA, quantidadeParaCampo } from "../Utils/lerQuantidade";
import { CATEGORIA_VENDAS } from "../Utils/precoMedio";
import { CampoQuantidade } from "./CampoQuantidade";
import { AvisoReembolso, CaixaDevolucao, CATEGORIA_REEMBOLSOS } from "./CaixaDevolucao";
import { Informacao } from "./Informacao";
import { CLASSE_CAMPO, CLASSE_ROTULO, BOTAO_SECUNDARIO, opcaoEmCaixa } from "./pecas";
import { Janela } from "./Janela";

/** Transação usada como modelo pelo "Duplicar": os dados dela, sem a data e sem a repetição. */
export interface ModeloDeTransacao {
  descricao: string;
  valor: number;
  tipo: TipoTransacao;
  categoriaId: number;
  cartaoId?: number | null;
  quantidade?: number | null;
  /** Abre com a caixa "Dinheiro devolvido" marcada ("Registrar devolução"). */
  devolucao?: boolean;
}

const NOME_DO_TIPO = {
  [TipoTransacao.Receita]: "receita",
  [TipoTransacao.Despesa]: "despesa",
  [TipoTransacao.Investimento]: "investimento",
} as const;

interface ModalNovaTransacaoProps {
  aberto: boolean;
  /** Ao abrir, preenche o cadastro com esta transação ("Duplicar"). */
  modelo?: ModeloDeTransacao | null;
  /** Dia escolhido no calendário ("YYYY-MM-DD"). Sem ele, a data começa em hoje. */
  dia?: string;
  onFechar: () => void;
  /** Avisado depois de cadastrar uma transação ou compra parcelada. */
  onCriou: () => void;
  /** Transações já lançadas, para a venda mostrar o preço médio e o lucro. */
  transacoes?: readonly TransacaoResponse[];
}

/** Cadastro de transação ou compra parcelada em modal, usado na Visão geral e na aba Transações. */
export function ModalNovaTransacao({ aberto, modelo, dia, onFechar, onCriou, transacoes = [] }: ModalNovaTransacaoProps) {
  const { dialogo } = useDialogo({ onFechar, aberto });
  const erros = useErrosDosCampos();

  const [descricao, setDescricao] = useState("");

  const [valor, setValor] = useState("");

  const [tipo, setTipo] = useState<TipoTransacao | "">("");

  const [categoriaId, setCategoriaId] = useState<number | "">("");

  // Nula até a pessoa mexer no campo: até lá vale o dia do calendário ou hoje. Abrir de novo esquece a data digitada.
  const [dataDigitada, setData] = useState<string | null>(null);

  const [cartaoId, setCartaoId] = useState<number | "">("");

  const [quantidadeParcelas, setQuantidadeParcelas] = useState("1");

  const [quantidade, setQuantidade] = useState("");

  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);

  const [cartoes, setCartoes] = useState<CartaoResponse[]>([]);

  const [loadingCriar, setLoadingCriar] = useState(false);

  const [falhaDasOpcoes, setFalhaDasOpcoes] = useState<string | null>(null);

  const [tentativa, setTentativa] = useState(0);

  const [erro, setErro] = useState<string | null>(null);

  // Algo digitado e não salvo: "Cancelar" pergunta antes de limpar. Fechar de outro jeito guarda.
  const [digitou, setDigitou] = useState(false);

  const [perguntando, setPerguntando] = useState(false);

  const [tipoSelecionado, setTipoSelecionado] = useState<"" | "receita" | "despesa" | "investimento">("");

  const [formaPagamento, setFormaPagamento] = useState<"" | "dinheiro" | "cartao">("");

  const [repetir, setRepetir] = useState(false);

  const [devolucao, setDevolucao] = useState(false);

  const [mesFinal, setMesFinal] = useState("");

  const [estavaAberto, setEstavaAberto] = useState(false);
  if (aberto !== estavaAberto) {
    setEstavaAberto(aberto);
    setData(null);
    setErro(null);
    if (aberto && modelo) {
      setDigitou(false);
      const nome = NOME_DO_TIPO[modelo.tipo];
      setDescricao(modelo.descricao);
      setValor(valorParaCampo(modelo.valor));
      setTipo(modelo.tipo);
      setTipoSelecionado(nome);
      setFormaPagamento(nome === "despesa" ? (modelo.cartaoId ? "cartao" : "dinheiro") : "");
      setCategoriaId(modelo.categoriaId);
      setCartaoId(modelo.cartaoId ?? "");
      setQuantidadeParcelas("1");
      setQuantidade(quantidadeParaCampo(modelo.quantidade));
      setRepetir(false);
      setMesFinal("");
      setDevolucao(Boolean(modelo.devolucao) && nome === "despesa");
    }
  }
  const data = dataDigitada ?? dia ?? dayjs().format("YYYY-MM-DD");

  const usaCartao = tipoSelecionado === "despesa" && formaPagamento === "cartao";

  // Dinheiro que voltou de uma despesa: não se parcela nem se repete.
  const ehDevolucao = devolucao && tipoSelecionado === "despesa";

  const ehParcelada = quantidadeParcelas !== "1" && usaCartao && !ehDevolucao;

  // Compra parcelada já se repete pelas parcelas.
  const ehRecorrente = repetir && !ehParcelada && !ehDevolucao;

  const opcoesMesFinal = ehRecorrente ? mesesFinais(data) : [];

  // Trocar a data pode tirar o mês escolhido da lista.
  const mesFinalValido = opcoesMesFinal.some((mes) => mes.valor === mesFinal) ? mesFinal : "";

  const valorLido = lerValor(valor);

  // Categorias e cartões são buscados a cada abertura, para não ficarem desatualizados.
  useEffect(() => {
    if (!aberto) return;
    let cancelado = false;
    async function carregarOpcoes() {
      try {
        const [categoriasData, cartoesData] = await Promise.all([consultarCategoria(), consultarCartoes()]);
        if (cancelado) return;
        setCategorias(categoriasData);
        setCartoes(cartoesData);
        setFalhaDasOpcoes(null);
      } catch (error) {
        if (cancelado) return;
        console.error(error);
        setFalhaDasOpcoes(mensagemErroCarregar(error, "Não foi possível carregar as categorias e os cartões."));
      }
    }
    carregarOpcoes();
    return () => {
      cancelado = true;
    };
  }, [aberto, tentativa]);

  const categoriasFiltradas = (Array.isArray(categorias) ? categorias : []).filter((categoria) => {
    if (tipoSelecionado === "receita") return categoria.finalidade === Finalidade.Receita;

    if (tipoSelecionado === "despesa") return categoria.finalidade === Finalidade.Despesa;

    if (tipoSelecionado === "investimento") return categoria.finalidade === Finalidade.Investimento;

    return false;
  });

  // Quantidade só em compra de investimento e em venda, lançadas uma vez: a recorrência não guarda quantidade.
  const ehVendaEscolhida =
    tipoSelecionado === "receita" && categoriasFiltradas.some((categoria) => categoria.id === categoriaId && categoria.descricao === CATEGORIA_VENDAS);
  const mostraQuantidade = !ehRecorrente && !ehParcelada && (tipoSelecionado === "investimento" || ehVendaEscolhida);
  const ehReembolsoEmReceita =
    tipoSelecionado === "receita" && categoriasFiltradas.some((categoria) => categoria.id === categoriaId && categoria.descricao === CATEGORIA_REEMBOLSOS);
  const quantidadeLida = mostraQuantidade ? lerQuantidade(quantidade) : null;

  function limparLancamento() {
    setDescricao("");
    setValor("");
    setCategoriaId("");
    setQuantidadeParcelas("1");
    setQuantidade("");
    setRepetir(false);
    setMesFinal("");
    setDevolucao(false);
    setDigitou(false);
  }

  function limparTudo() {
    limparLancamento();
    setTipo("");
    setTipoSelecionado("");
    setFormaPagamento("");
    setData(null);
    setCartaoId("");
  }

  function descartar() {
    setPerguntando(false);
    limparTudo();
    erros.conferir([]);
    onFechar();
  }

  /** Com `outra`, grava e deixa a janela aberta para a próxima, com o mesmo tipo, data, pagamento e cartão. */
  async function CriarTransacao(outra = false) {
    if (loadingCriar) return;

    const valorNumerico = valorLido;
    const hoje = dayjs().format("YYYY-MM-DD");

    const comErro = erros.conferir([
      ["descricao", !descricao.trim() && "Escreva a descrição."],
      ["valor", valor === "" ? "Escreva o valor." : valorNumerico === null && VALOR_INVALIDO],
      ["data", !data ? "Escolha a data." : ehParcelada && data > hoje && "Numa compra parcelada, a data não pode ser depois de hoje."],
      ["tipo", tipo === "" && "Escolha o tipo."],
      ["forma-pagamento-grupo", tipoSelecionado === "despesa" && formaPagamento === "" && (ehDevolucao ? "Escolha onde o dinheiro voltou." : "Escolha como você pagou.")],
      ["categoria", tipo !== "" && categoriaId === "" && "Escolha a categoria."],
      ["cartao", usaCartao && cartaoId === "" && "Escolha o cartão."],
      ["quantidade", mostraQuantidade && quantidade.trim() !== "" && quantidadeLida === null && QUANTIDADE_INVALIDA],
    ]);

    if (comErro || valorNumerico === null || tipo === "") return;

    try {
      setLoadingCriar(true);
      setErro(null);

      const dataFormatada = dayjs(data).format("YYYY-MM-DD");

      if (ehParcelada) {
        await criarCompraParcelada({
          descricao: descricao.trim(),

          valorTotal: valorNumerico,

          quantidadeParcelas: Number(quantidadeParcelas),

          dataCompra: dataFormatada,

          cartaoId: Number(cartaoId),

          categoriaId: Number(categoriaId),
        });

        toast.success("Compra parcelada salva.");
        if (!outra) onFechar();

        onCriou();
      } else {
        const cartaoDaDespesa = Number(tipo) === 2 && usaCartao && cartaoId !== "" ? Number(cartaoId) : null;

        if (ehRecorrente) {
          await criarRecorrencia({
            descricao: descricao.trim(),
            valor: valorNumerico,
            tipo,
            categoriaId: Number(categoriaId),
            cartaoId: cartaoDaDespesa,
            data: dataFormatada,
            mesFinal: mesFinalValido || null,
          });
        } else {
          const payload: TransacaoRequest = {
            descricao: descricao.trim(),

            valor: valorNumerico,

            tipo,

            categoriaId: Number(categoriaId),

            data: dataFormatada,

            cartaoId: cartaoDaDespesa,

            // Só investimento e venda levam quantidade; sem o campo, a API grava vazia.
            ...(mostraQuantidade && { quantidade: quantidadeLida }),
            ...(ehDevolucao && { devolucao: true }),
          };

          await criarTransacao(payload);
        }

        toast.success(ehRecorrente ? "Transação salva. Ela se repete todo mês." : ehDevolucao ? "Devolução salva." : "Transação salva.");
        if (!outra) onFechar();

        onCriou();
      }

      if (outra) {
        limparLancamento();
        // A próxima continua no mesmo dia, mesmo que a pessoa não tenha mexido na data.
        setData(data);
        document.getElementById("descricao")?.focus();
      } else {
        limparTudo();
      }
    } catch (error) {
      console.error(error);

      setErro(mensagemErroApi(error, "Não foi possível salvar a transação. Tente de novo."));
    } finally {
      setLoadingCriar(false);
    }
  }

  if (!aberto) return null;

  return (
    <Janela
      testid="modal-cadastro"
      dialogo={dialogo}
      titulo="Nova transação"
      onFechar={onFechar}
      largura="max-w-3xl"
      onMudar={(evento) => {
        setDigitou(true);
        erros.aoMudar(evento);
      }}
      onEnviar={() => void CriarTransacao()}
    >
          {falhaDasOpcoes && (
            <FalhaAoCarregar
              mensagem={falhaDasOpcoes}
              onTentar={() => {
                setFalhaDasOpcoes(null);
                setTentativa((atual) => atual + 1);
              }}
              className="mb-4"
            />
          )}

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label htmlFor="descricao" className={CLASSE_ROTULO}>
                Descrição
              </label>

              <input id="descricao" {...erros.marcar("descricao")} className={CLASSE_CAMPO} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
              {erros.mensagem("descricao")}
            </div>

            <div>
              <label htmlFor="valor" className={CLASSE_ROTULO}>
                {ehRecorrente ? "Valor por mês" : ehParcelada ? "Valor total" : "Valor"}
              </label>

              <CampoValor id="valor" {...erros.marcar("valor")} className={CLASSE_CAMPO} valor={valor} onMudar={(novo) => {
                // Um valor colado não passa pelo onChange do formulário.
                setDigitou(true);
                setValor(novo);
              }} />
              {erros.mensagem("valor")}
            </div>

            <div>
              <label htmlFor="data" className={CLASSE_ROTULO}>
                {ehDevolucao ? "Data em que o dinheiro voltou" : "Data"}
              </label>

              <input id="data" {...erros.marcar("data")} type="date" max={ehParcelada ? dayjs().format("YYYY-MM-DD") : undefined} className={CLASSE_CAMPO} value={data} onChange={(e) => setData(e.target.value)} />
              {erros.mensagem("data")}
            </div>

            <div>
              <label htmlFor="tipo" className={CLASSE_ROTULO}>
                Tipo
              </label>

              <select
                id="tipo"
                {...erros.marcar("tipo")}
                className={CLASSE_CAMPO}
                value={tipoSelecionado}
                onChange={(e) => {
                  const novoTipo = e.target.value as typeof tipoSelecionado;

                  setTipoSelecionado(novoTipo);

                  setFormaPagamento("");

                  setTipo(
                    novoTipo === "receita"
                      ? TipoTransacao.Receita
                      : novoTipo === "despesa"
                        ? TipoTransacao.Despesa
                        : novoTipo === "investimento"
                          ? TipoTransacao.Investimento
                          : "",
                  );

                  setCategoriaId("");

                  if (novoTipo !== "despesa") {
                    setCartaoId("");

                    setQuantidadeParcelas("1");

                    setDevolucao(false);
                  }
                }}
              >
                <option value="">Selecione</option>

                <option value="receita">Receita</option>

                <option value="despesa">Despesa</option>

                <option value="investimento">Investimento</option>
              </select>
              {erros.mensagem("tipo")}
            </div>

            {tipoSelecionado === "despesa" && (
              <div className="md:col-span-2">
                <span id="forma-pagamento" className="mb-2 block text-sm font-semibold text-texto-suave">
                  {ehDevolucao ? "Onde o dinheiro voltou?" : "Como você pagou?"}
                </span>

                <div id="forma-pagamento-grupo" role="group" aria-labelledby="forma-pagamento" {...erros.marcar("forma-pagamento-grupo")} className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      erros.limpar("forma-pagamento-grupo");
                      setFormaPagamento("dinheiro");

                      setCartaoId("");

                      setQuantidadeParcelas("1");
                    }}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${opcaoEmCaixa(formaPagamento === "dinheiro")}`}
                  >
                    Dinheiro / Débito / Pix
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      erros.limpar("forma-pagamento-grupo");
                      setFormaPagamento("cartao");
                    }}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${opcaoEmCaixa(formaPagamento === "cartao")}`}
                  >
                    Cartão de crédito
                  </button>
                </div>
                {erros.mensagem("forma-pagamento-grupo")}
              </div>
            )}

            {tipo === 2 && usaCartao && !ehDevolucao && (
              <div>
                <label htmlFor="parcelas" className={CLASSE_ROTULO}>
                  Parcelas
                </label>

                <select id="parcelas" className={CLASSE_CAMPO} value={quantidadeParcelas} onChange={(e) => setQuantidadeParcelas(e.target.value)}>
                  <option value="1">À vista</option>

                  {Array.from({ length: 59 }, (_, i) => i + 2).map((qtd) => (
                    <option key={qtd} value={qtd}>
                      {qtd}x
                    </option>
                  ))}
                </select>
              </div>
            )}

            {tipo !== 2 && (
              <div>
                <label htmlFor="categoria" className={CLASSE_ROTULO}>
                  Categoria
                </label>

                <select
                  id="categoria"
                  {...erros.marcar("categoria")}
                  className={CLASSE_CAMPO}
                  value={categoriaId}
                  onChange={(e) => setCategoriaId(e.target.value === "" ? "" : Number(e.target.value))}
                >
                  <option value="">Selecione</option>

                  {categoriasFiltradas.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.descricao}
                    </option>
                  ))}
                </select>
                {erros.mensagem("categoria")}
                {ehReembolsoEmReceita && <AvisoReembolso />}
              </div>
            )}

            {mostraQuantidade && (
              <CampoQuantidade
                id="quantidade"
                className={CLASSE_CAMPO}
                valor={quantidade}
                onMudar={setQuantidade}
                erros={erros}
                venda={ehVendaEscolhida ? { transacoes, descricao, data, valor: valorLido } : null}
              />
            )}

            {tipo === 2 && (
              <>
                <div>
                  <label htmlFor="categoria" className={CLASSE_ROTULO}>
                    Categoria
                  </label>

                  <select
                    id="categoria"
                    {...erros.marcar("categoria")}
                    className={CLASSE_CAMPO}
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(e.target.value === "" ? "" : Number(e.target.value))}
                  >
                    <option value="">Selecione uma categoria</option>

                    {categoriasFiltradas.map((categoria) => (
                      <option key={categoria.id} value={categoria.id}>
                        {categoria.descricao}
                      </option>
                    ))}
                  </select>
                  {erros.mensagem("categoria")}
                </div>

                {usaCartao && (
                  <div>
                    <label htmlFor="cartao" className={CLASSE_ROTULO}>
                      Cartão de crédito
                    </label>

                    <select
                      id="cartao"
                      {...erros.marcar("cartao")}
                      className={CLASSE_CAMPO}
                      value={cartaoId}
                      onChange={(e) => setCartaoId(e.target.value === "" ? "" : Number(e.target.value))}
                    >
                      <option value="">Selecione o cartão</option>

                      {cartoes.map((cartao) => (
                        <option key={cartao.id} value={cartao.id}>
                          {cartao.nome}
                        </option>
                      ))}
                    </select>
                    {erros.mensagem("cartao")}
                  </div>
                )}
              </>
            )}

            {ehParcelada && tipo === 2 && valorLido !== null && (
              <div className="md:col-span-2 rounded-2xl border border-borda bg-linear-to-br from-espuma to-superficie p-5">
                <div className="flex items-center gap-1 text-texto-suave">
                  <p className="font-semibold text-texto">Resumo do parcelamento</p>
                  <Informacao sobre="a divisão das parcelas">Se a divisão não der exata, os centavos são acertados entre as parcelas. A soma dá sempre o valor total.</Informacao>
                </div>

                <div className="mt-3 grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
                  <span className="rounded-xl bg-superficie px-3 py-3 text-texto-suave shadow-sm">
                    Valor total<strong className="mt-1 block text-lg text-texto">{formatarValor(valorLido)}</strong>
                  </span>

                  <span className="rounded-xl bg-superficie px-3 py-3 text-texto-suave shadow-sm">
                    Valor aproximado por parcela
                    <strong className="mt-1 block text-lg text-texto">
                      {formatarValor(valorLido / Number(quantidadeParcelas))}
                    </strong>
                  </span>
                </div>
              </div>
            )}

            {tipoSelecionado === "despesa" && (
              <CaixaDevolucao
                marcada={ehDevolucao}
                noCartao={usaCartao}
                onMudar={(marcada) => {
                  setDevolucao(marcada);
                  if (marcada) {
                    setQuantidadeParcelas("1");
                    setRepetir(false);
                  }
                }}
              />
            )}

            {!ehParcelada && !ehDevolucao && (
              <div className={`md:col-span-2 rounded-2xl border p-4 transition ${ehRecorrente ? "border-tinta bg-tinta/5" : "border-borda bg-superficie"}`}>
                <div className="flex items-center gap-1 text-texto-suave">
                  <label className="flex flex-1 cursor-pointer items-center justify-between gap-4">
                    <span className="text-sm font-semibold text-texto">Repetir todo mês</span>
                    <input
                      type="checkbox"
                      role="switch"
                      checked={repetir}
                      onChange={(e) => setRepetir(e.target.checked)}
                      aria-describedby="ajuda-repetir"
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className="relative h-6 w-11 shrink-0 rounded-full bg-borda transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-tinta peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-tinta peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-superficie"
                    />
                  </label>
                  {!ehRecorrente && (
                    <Informacao sobre="Repetir todo mês" id="ajuda-repetir">
                      Para salário, aluguel, assinaturas e outros valores fixos.
                    </Informacao>
                  )}
                </div>

                {ehRecorrente && (
                  <p id="ajuda-repetir" className="mt-1 text-sm text-texto-suave">
                    {resumoDaRepeticao(data, dayjs().format("YYYY-MM-DD"), mesFinalValido || null)}
                  </p>
                )}

                {ehRecorrente && (
                  <div className="mt-4">
                    <label htmlFor="mes-final" className={CLASSE_ROTULO}>
                      Repetir até (opcional)
                    </label>

                    <select id="mes-final" className={CLASSE_CAMPO} value={mesFinalValido} onChange={(e) => setMesFinal(e.target.value)} disabled={!data}>
                      <option value="">Sem data para acabar</option>

                      {opcoesMesFinal.map((mes) => (
                        <option key={mes.valor} value={mes.valor}>
                          {mes.rotulo}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            )}

            <BotoesDaJanela
              className="border-t border-borda pt-5 md:col-span-2"
              onCancelar={() => (digitou ? setPerguntando(true) : descartar())}
              ocupado={loadingCriar}
              rotulo="Salvar"
              erro={erro}
              meio={
                <button type="button" onClick={() => void CriarTransacao(true)} disabled={loadingCriar} className={BOTAO_SECUNDARIO}>
                  Salvar e adicionar outra
                </button>
              }
            />
          </div>
      {perguntando && <PerguntaDescartar onContinuar={() => setPerguntando(false)} onDescartar={descartar} />}
    </Janela>
  );
}
