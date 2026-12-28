import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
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
import { camposQueFaltam } from "../Utils/camposQueFaltam";
import { formatarValor } from "../Utils/formatarValor";
import { mensagemErroApi, mensagemErroCarregar } from "../Utils/mensagemErroApi";
import { mesesFinais, resumoDaRepeticao } from "../Utils/recorrencia";
import { useDialogo } from "../Utils/useDialogo";

import { Button } from "./Button";
import { CardSecao } from "./CardSecao";
import { IconeMais } from "./IconesSecao";

interface ModalNovaTransacaoProps {
  aberto: boolean;
  /** Dia escolhido no calendário ("YYYY-MM-DD"). Sem ele, a data começa em hoje. */
  dia?: string;
  onFechar: () => void;
  /** Avisado depois de cadastrar uma transação ou compra parcelada. */
  onCriou: () => void;
}

/** Cadastro de transação ou compra parcelada em modal, usado na Visão geral e na aba Transações. */
export function ModalNovaTransacao({ aberto, dia, onFechar, onCriou }: ModalNovaTransacaoProps) {
  const dialogo = useDialogo({ onFechar, aberto });

  const [descricao, setDescricao] = useState("");

  const [valor, setValor] = useState("");

  const [tipo, setTipo] = useState<TipoTransacao | "">("");

  const [categoriaId, setCategoriaId] = useState<number | "">("");

  // Nula até a pessoa mexer no campo: até lá vale o dia do calendário ou hoje. Abrir de novo esquece a data digitada.
  const [dataDigitada, setData] = useState<string | null>(null);
  const [estavaAberto, setEstavaAberto] = useState(aberto);
  if (aberto !== estavaAberto) {
    setEstavaAberto(aberto);
    setData(null);
  }
  const data = dataDigitada ?? dia ?? dayjs().format("YYYY-MM-DD");

  const [cartaoId, setCartaoId] = useState<number | "">("");

  const [quantidadeParcelas, setQuantidadeParcelas] = useState("1");

  const [categorias, setCategorias] = useState<CategoriaResponse[]>([]);

  const [cartoes, setCartoes] = useState<CartaoResponse[]>([]);

  const [loadingCriar, setLoadingCriar] = useState(false);

  const [tipoSelecionado, setTipoSelecionado] = useState<"" | "receita" | "despesa" | "investimento">("");

  const [formaPagamento, setFormaPagamento] = useState<"" | "dinheiro" | "cartao">("");

  const usaCartao = tipoSelecionado === "despesa" && formaPagamento === "cartao";

  const ehParcelada = quantidadeParcelas !== "1" && usaCartao;

  const [repetir, setRepetir] = useState(false);

  const [mesFinal, setMesFinal] = useState("");

  // Compra parcelada já se repete pelas parcelas.
  const ehRecorrente = repetir && !ehParcelada;

  const opcoesMesFinal = ehRecorrente ? mesesFinais(data) : [];

  // Trocar a data pode tirar o mês escolhido da lista.
  const mesFinalValido = opcoesMesFinal.some((mes) => mes.valor === mesFinal) ? mesFinal : "";

  const valorLido = lerValor(valor);

  const classeCampo =
    "w-full rounded-xl border border-borda bg-superficie px-3.5 py-3 text-sm text-texto shadow-sm outline-none transition placeholder:text-texto-suave hover:border-borda focus:border-tinta focus:ring-4 focus:ring-tinta/15 disabled:cursor-not-allowed disabled:bg-espuma disabled:text-texto-suave";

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
      } catch (error) {
        if (cancelado) return;
        console.error(error);
        toast.error(mensagemErroCarregar(error, "Não foi possível carregar as categorias e os cartões. Atualize a página."));
      }
    }
    carregarOpcoes();
    return () => {
      cancelado = true;
    };
  }, [aberto]);

  const categoriasFiltradas = (Array.isArray(categorias) ? categorias : []).filter((categoria) => {
    if (tipoSelecionado === "receita") return categoria.finalidade === Finalidade.Receita;

    if (tipoSelecionado === "despesa") return categoria.finalidade === Finalidade.Despesa;

    if (tipoSelecionado === "investimento") return categoria.finalidade === Finalidade.Investimento;

    return false;
  });

  async function CriarTransacao() {
    if (loadingCriar) return;

    if (!descricao.trim() || valor === "" || tipo === "" || !data) {
      toast.error(camposQueFaltam([["descrição", !descricao.trim()], ["valor", valor === ""], ["data", !data], ["tipo", tipo === ""]]));

      return;
    }

    if (tipoSelecionado === "despesa" && formaPagamento === "") {
      toast.error("Escolha como você pagou.");

      return;
    }

    const valorNumerico = valorLido;

    if (ehParcelada && data > dayjs().format("YYYY-MM-DD")) {
      toast.error("Numa compra parcelada, a data não pode ser depois de hoje.");
      return;
    }

    if (valorNumerico === null) {
      toast.error(VALOR_INVALIDO);

      return;
    }

    if (Number(tipo) !== 2) {
      if (ehParcelada) {
        toast.error("Só despesas podem ser parceladas.");

        return;
      }

      if (categoriaId === "") {
        toast.error("Selecione uma categoria.");

        return;
      }
    }

    if (Number(tipo) === 2 && usaCartao && cartaoId === "") {
      toast.error("Selecione um cartão para registrar a despesa.");

      return;
    }

    if (ehParcelada && categoriaId === "") {
      toast.error("Selecione uma categoria para a compra parcelada.");

      return;
    }

    try {
      setLoadingCriar(true);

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
        onFechar();

        onCriou();
      } else {
        if (categoriaId === "") {
          toast.error("Selecione uma categoria.");

          return;
        }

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
          };

          await criarTransacao(payload);
        }

        toast.success(ehRecorrente ? "Transação salva. Ela se repete todo mês." : "Transação salva.");
        onFechar();

        onCriou();
      }

      setDescricao("");

      setValor("");

      setTipo("");

      setTipoSelecionado("");

      setFormaPagamento("");

      setCategoriaId("");

      setData(null);

      setCartaoId("");

      setQuantidadeParcelas("1");

      setRepetir(false);

      setMesFinal("");
    } catch (error) {
      console.error(error);

      toast.error(mensagemErroApi(error, "Não foi possível salvar a transação. Tente de novo."));
    } finally {
      setLoadingCriar(false);
    }
  }

  if (!aberto) return null;

  return createPortal(
    <div
      data-testid="modal-cadastro"
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Nova transação"
      className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl">
        <button
          type="button"
          aria-label="Fechar"
          onClick={() => onFechar()}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <CardSecao
          titulo="Nova transação"
          variante="formulario"
          icone={<IconeMais />}
          descricao="Registre receitas, despesas e compras parceladas."
        >

          <form
            noValidate
            onSubmit={(evento) => {
              evento.preventDefault();
              void CriarTransacao();
            }}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label htmlFor="descricao" className="mb-2 block text-sm font-semibold text-texto-suave">
                Descrição
              </label>

              <input id="descricao" className={classeCampo} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
            </div>

            <div>
              <label htmlFor="valor" className="mb-2 block text-sm font-semibold text-texto-suave">
                {ehRecorrente ? "Valor por mês" : ehParcelada ? "Valor total" : "Valor"}
              </label>

              <input
                id="valor"
                inputMode="decimal"
                className={classeCampo}
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                placeholder="Ex.: 1200,00"
              />
            </div>

            <div>
              <label htmlFor="data" className="mb-2 block text-sm font-semibold text-texto-suave">
                Data
              </label>

              <input id="data" type="date" max={ehParcelada ? dayjs().format("YYYY-MM-DD") : undefined} className={classeCampo} value={data} onChange={(e) => setData(e.target.value)} />
            </div>

            <div>
              <label htmlFor="tipo" className="mb-2 block text-sm font-semibold text-texto-suave">
                Tipo
              </label>

              <select
                id="tipo"
                className={classeCampo}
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
                  }
                }}
              >
                <option value="">Selecione</option>

                <option value="receita">Receita</option>

                <option value="despesa">Despesa</option>

                <option value="investimento">Investimento</option>
              </select>
            </div>

            {tipoSelecionado === "despesa" && (
              <div className="md:col-span-2">
                <span id="forma-pagamento" className="mb-2 block text-sm font-semibold text-texto-suave">
                  Como você pagou?
                </span>

                <div role="group" aria-labelledby="forma-pagamento" className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setFormaPagamento("dinheiro");

                      setCartaoId("");

                      setQuantidadeParcelas("1");
                    }}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                      formaPagamento === "dinheiro"
                        ? "border-tinta bg-espuma text-texto ring-2 ring-tinta/20"
                        : "border-borda bg-superficie text-texto-suave hover:border-borda"
                    }`}
                  >
                    Dinheiro / Débito / Pix
                  </button>

                  <button
                    type="button"
                    onClick={() => setFormaPagamento("cartao")}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                      formaPagamento === "cartao"
                        ? "border-tinta bg-espuma text-texto ring-2 ring-tinta/20"
                        : "border-borda bg-superficie text-texto-suave hover:border-borda"
                    }`}
                  >
                    Cartão de crédito
                  </button>
                </div>
              </div>
            )}

            {tipo === 2 && usaCartao && (
              <div>
                <label htmlFor="parcelas" className="mb-2 block text-sm font-semibold text-texto-suave">
                  Parcelas
                </label>

                <select id="parcelas" className={classeCampo} value={quantidadeParcelas} onChange={(e) => setQuantidadeParcelas(e.target.value)}>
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
                <label htmlFor="categoria" className="mb-2 block text-sm font-semibold text-texto-suave">
                  Categoria
                </label>

                <select
                  id="categoria"
                  className={classeCampo}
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
              </div>
            )}

            {tipo === 2 && (
              <>
                <div>
                  <label htmlFor="categoria" className="mb-2 block text-sm font-semibold text-texto-suave">
                    Categoria
                  </label>

                  <select
                    id="categoria"
                    className={classeCampo}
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
                </div>

                {usaCartao && (
                  <div>
                    <label htmlFor="cartao" className="mb-2 block text-sm font-semibold text-texto-suave">
                      Cartão de crédito
                    </label>

                    <select
                      id="cartao"
                      className={classeCampo}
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
                  </div>
                )}
              </>
            )}

            {ehParcelada && tipo === 2 && valorLido !== null && (
              <div className="md:col-span-2 rounded-2xl border border-borda bg-linear-to-br from-espuma to-superficie p-5">
                <p className="font-semibold text-texto">Resumo do parcelamento</p>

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

                <p className="text-xs text-texto-suave mt-2">
                  Se a divisão não der exata, os centavos são acertados entre as parcelas. A soma dá sempre o valor total.
                </p>
              </div>
            )}

            {!ehParcelada && (
              <div className={`md:col-span-2 rounded-2xl border p-4 transition ${ehRecorrente ? "border-tinta bg-tinta/5" : "border-borda bg-superficie"}`}>
                <label className="flex cursor-pointer items-center justify-between gap-4">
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
                    className="relative h-6 w-11 shrink-0 rounded-full bg-borda transition after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:shadow after:transition peer-checked:bg-tinta peer-checked:after:translate-x-5 peer-focus-visible:ring-4 peer-focus-visible:ring-tinta/30"
                  />
                </label>

                <p id="ajuda-repetir" className="mt-1 text-sm text-texto-suave">
                  {ehRecorrente
                    ? resumoDaRepeticao(data, dayjs().format("YYYY-MM-DD"), mesFinalValido || null)
                    : "Para salário, aluguel, assinaturas e outros valores fixos."}
                </p>

                {ehRecorrente && (
                  <div className="mt-4">
                    <label htmlFor="mes-final" className="mb-2 block text-sm font-semibold text-texto-suave">
                      Repetir até (opcional)
                    </label>

                    <select id="mes-final" className={classeCampo} value={mesFinalValido} onChange={(e) => setMesFinal(e.target.value)} disabled={!data}>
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

            <div className="md:col-span-2 border-t border-borda pt-5">
              <Button
                tipo="submit"
                label={loadingCriar ? "Salvando..." : ehParcelada && tipo === 2 ? "Salvar compra parcelada" : "Salvar transação"}
                variant="primary"
                disabled={loadingCriar}
              />
            </div>
          </form>
        </CardSecao>
      </div>
    </div>,
    document.body,
  );
}
