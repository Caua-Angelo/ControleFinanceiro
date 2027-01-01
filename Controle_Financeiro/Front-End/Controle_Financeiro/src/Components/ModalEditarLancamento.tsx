import { useState } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import toast from "react-hot-toast";

import type { CartaoResponse } from "../Services/CartaoService";
import { atualizarCompraParcelada, criarCompraParcelada } from "../Services/CompraParceladaService";
import { alterarTransacao, deletarTransacao, type TransacaoRequest } from "../Services/TransacaoService";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import { Finalidade } from "../Types/Finalidade";
import { TipoTransacao } from "../Types/TipoTransacao";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { VALOR_INVALIDO, lerValor } from "../Utils/lerValor";
import { lerQuantidade, QUANTIDADE_INVALIDA, quantidadeParaCampo } from "../Utils/lerQuantidade";
import { CATEGORIA_VENDAS } from "../Utils/precoMedio";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { valorParaCampo } from "../Utils/valorEmReais";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { useDialogo } from "../Utils/useDialogo";

import { Button } from "./Button";
import { CampoQuantidade } from "./CampoQuantidade";
import { CampoValor } from "./CampoValor";
import { AvisoReembolso, CaixaDevolucao, CATEGORIA_REEMBOLSOS } from "./CaixaDevolucao";
import { Informacao } from "./Informacao";

type TransacaoComCartao = TransacaoResponse & { cartaoId?: number | null };

export type LancamentoEmEdicao = { transacao: TransacaoResponse; compra?: undefined } | { compra: CompraParceladaResponse; transacao?: undefined };

interface ModalEditarLancamentoProps {
  lancamento: LancamentoEmEdicao;
  categorias: CategoriaResponse[];
  cartoes: CartaoResponse[];
  onFechar: () => void;
  /** Busca os dados de novo; a janela só fecha com a tela já atualizada. */
  onAlterou: () => Promise<void>;
  /** Transações já lançadas, para a venda mostrar o preço médio e o lucro. */
  transacoes?: readonly TransacaoResponse[];
}

/** Edição de transação ou compra parcelada em modal, usada na aba Transações e no calendário. Monte só quando for abrir. */
export function ModalEditarLancamento({ lancamento, categorias, cartoes, onFechar, onAlterou, transacoes = [] }: ModalEditarLancamentoProps) {
  const { transacao, compra } = lancamento;
  // Mudar valor, parcelas, data ou cartão refaz as parcelas, e a API recusa isso depois do primeiro pagamento.
  const temParcelaPaga = compra?.parcelas.some((parcela) => parcela.paga) ?? false;
  const travado = { disabled: temParcelaPaga, "aria-describedby": temParcelaPaga ? "motivo-travado" : undefined };
  const cartaoAtual = compra ? compra.cartaoId : (transacao as TransacaoComCartao).cartaoId;

  const [descricao, setDescricao] = useState(compra ? compra.descricao : transacao.descricao);
  const [valor, setValor] = useState(valorParaCampo(compra ? compra.valorTotal : transacao.valor));
  const [tipo, setTipo] = useState<TipoTransacao | "">(compra ? TipoTransacao.Despesa : transacao.tipo);
  const [categoriaId, setCategoriaId] = useState<number | "">(compra ? compra.categoriaId : transacao.categoriaId);
  const [data, setData] = useState((compra ? compra.dataCompra : transacao.data).split("T")[0]);
  const [cartaoId, setCartaoId] = useState<number | "">(cartaoAtual ?? "");
  const [quantidadeParcelas, setQuantidadeParcelas] = useState(compra ? String(compra.quantidadeParcelas) : "1");
  const [formaPagamento, setFormaPagamento] = useState<"" | "dinheiro" | "cartao">(
    !compra && transacao.tipo !== TipoTransacao.Despesa ? "" : cartaoAtual ? "cartao" : "dinheiro",
  );
  const [quantidade, setQuantidade] = useState(quantidadeParaCampo(compra ? null : transacao.quantidade));
  const [devolucao, setDevolucao] = useState(Boolean(!compra && transacao.devolucao));
  const [salvando, setSalvando] = useState(false);
  // Dinheiro que voltou de uma despesa: não se parcela.
  const ehDevolucao = !compra && devolucao && tipo === TipoTransacao.Despesa;

  const erros = useErrosDosCampos();
  const campos = { descricao, valor, tipo, categoriaId, data, cartaoId, quantidadeParcelas, formaPagamento, quantidade, devolucao };
  const [iniciais] = useState(campos);
  const alterado = (Object.keys(campos) as (keyof typeof campos)[]).some((campo) => campos[campo] !== iniciais[campo]);
  const { dialogo, fechar, confirmacao } = useDialogo({ onFechar, ocupado: salvando, alterado });

  const classeCampo =
    `w-full rounded-xl border border-borda bg-superficie px-3.5 py-3 text-sm text-texto shadow-sm outline-none transition placeholder:text-texto-suave hover:border-borda focus:border-tinta focus:ring-4 focus:ring-tinta/15 disabled:cursor-not-allowed disabled:bg-espuma disabled:text-texto-suave ${CLASSE_CAMPO_COM_ERRO}`;

  const categoriasDoTipo = (Array.isArray(categorias) ? categorias : []).filter((categoria) => {
    if (tipo === "") return false;

    if (tipo === TipoTransacao.Receita) {
      return categoria.finalidade === Finalidade.Receita;
    }

    if (tipo === TipoTransacao.Despesa) {
      return categoria.finalidade === Finalidade.Despesa;
    }

    if (tipo === TipoTransacao.Investimento) {
      return categoria.finalidade === Finalidade.Investimento;
    }

    return false;
  });

  // Quantidade só em compra de investimento e em venda.
  const ehVendaEscolhida =
    tipo === TipoTransacao.Receita && categoriasDoTipo.some((categoria) => categoria.id === categoriaId && categoria.descricao === CATEGORIA_VENDAS);
  const mostraQuantidade = !compra && (tipo === TipoTransacao.Investimento || ehVendaEscolhida);
  const quantidadeLida = mostraQuantidade ? lerQuantidade(quantidade) : null;
  const ehReembolsoEmReceita =
    tipo === TipoTransacao.Receita && categoriasDoTipo.some((categoria) => categoria.id === categoriaId && categoria.descricao === CATEGORIA_REEMBOLSOS);

  const campoCategoria = (
    <div className="mb-4">
      <label htmlFor="categoria-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
        Categoria
      </label>

      <select
        id="categoria-edit"
        {...erros.marcar("categoria-edit")}
        className={classeCampo}
        value={categoriaId}
        onChange={(e) => setCategoriaId(e.target.value === "" ? "" : Number(e.target.value))}
      >
        <option value="">Selecione</option>

        {categoriasDoTipo.map((categoria) => (
          <option key={categoria.id} value={categoria.id}>
            {categoria.descricao}
          </option>
        ))}
      </select>
      {erros.mensagem("categoria-edit")}
      {ehReembolsoEmReceita && <AvisoReembolso />}
    </div>
  );

  async function salvar() {
    if (salvando) return;

    const valorNumerico = lerValor(valor);
    const despesaNoCartao = !compra && tipo === TipoTransacao.Despesa && formaPagamento === "cartao";

    const comErro = erros.conferir([
      ["input-descricao", !descricao.trim() && "Escreva a descrição."],
      ["input-valor", valor === "" ? "Escreva o valor." : valorNumerico === null && VALOR_INVALIDO],
      ["input-data", !data ? "Escolha a data." : compra && data > dayjs().format("YYYY-MM-DD") && "Numa compra parcelada, a data não pode ser depois de hoje."],
      ["tipo-edit", !compra && tipo === "" && "Escolha o tipo."],
      ["categoria-edit", categoriaId === "" && "Escolha a categoria."],
      ["parcelas-edit", compra && (Number(quantidadeParcelas) < 2 || Number(quantidadeParcelas) > 60) && "Escolha de 2 a 60 parcelas."],
      ["forma-pagamento-edit-grupo", !compra && tipo === TipoTransacao.Despesa && formaPagamento === "" && "Escolha como você pagou."],
      ["cartao-edit", (compra || despesaNoCartao) && cartaoId === "" && "Escolha o cartão."],
      ["quantidade-edit", mostraQuantidade && quantidade.trim() !== "" && quantidadeLida === null && QUANTIDADE_INVALIDA],
    ]);

    if (comErro || valorNumerico === null) return;

    if (compra) {

      try {
        setSalvando(true);

        await atualizarCompraParcelada(compra.id, {
          descricao: descricao.trim(),

          valorTotal: valorNumerico,

          quantidadeParcelas: Number(quantidadeParcelas),

          dataCompra: dayjs(data).format("YYYY-MM-DD"),

          cartaoId: Number(cartaoId),

          categoriaId: Number(categoriaId),
        });

        await onAlterou();

        toast.success("Compra parcelada salva.");
        onFechar();
      } catch (error) {
        console.error(error);

        toast.error(mensagemErroApi(error, "Não foi possível salvar a compra parcelada. Tente de novo."));
      } finally {
        setSalvando(false);
      }

      return;
    }

    if (Number(tipo) !== 2 && cartaoId !== "") {
      toast.error("Só despesas podem ser pagas com cartão de crédito.");

      return;
    }

    try {
      setSalvando(true);

      // Converter uma despesa normal em compra parcelada quando selecionado cartão e 2+ parcelas.

      if (!ehDevolucao && Number(tipo) === 2 && formaPagamento === "cartao" && Number(quantidadeParcelas) >= 2) {
        if (!cartaoId) {
          toast.error("Selecione um cartão para parcelar a compra.");

          return;
        }

        await criarCompraParcelada({
          descricao: descricao.trim(),

          valorTotal: valorNumerico,

          quantidadeParcelas: Number(quantidadeParcelas),

          dataCompra: dayjs(data).format("YYYY-MM-DD"),

          cartaoId: Number(cartaoId),

          categoriaId: Number(categoriaId),
        });

        await deletarTransacao(transacao.id);

        await onAlterou();

        toast.success("A transação virou uma compra parcelada.");
        onFechar();

        return;
      }

      const payload: TransacaoRequest = {
        descricao: descricao.trim(),

        valor: valorNumerico,

        tipo: tipo as TipoTransacao,

        categoriaId: Number(categoriaId),

        data: dayjs(data).format("YYYY-MM-DD"),

        cartaoId: Number(tipo) === 2 && formaPagamento === "cartao" && cartaoId !== "" ? Number(cartaoId) : null,

        // Só investimento e venda levam quantidade; sem o campo, a API grava vazia.
        ...(mostraQuantidade && { quantidade: quantidadeLida }),
        // Sem o campo, a API grava a despesa sem a marca: assim desmarcar também vale.
        ...(ehDevolucao && { devolucao: true }),
      };

      await alterarTransacao(transacao.id, payload);

      await onAlterou();

      toast.success(ehDevolucao ? "Devolução salva." : "Transação salva.");
      onFechar();
    } catch (error) {
      console.error(error);

      toast.error(mensagemErroApi(error, "Não foi possível salvar a transação. Tente de novo."));
    } finally {
      setSalvando(false);
    }
  }

  return createPortal(
    <div
      data-testid="modal-edicao"
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={compra ? "Editar compra parcelada" : "Editar transação"}
      className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form
        noValidate
        onChange={erros.aoMudar}
        onSubmit={(evento) => {
          evento.preventDefault();
          void salvar();
        }}
        className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-superficie/60 bg-superficie p-5 shadow-2xl sm:p-7"
      >
        <button
          type="button"
          aria-label="Fechar edição"
          onClick={fechar}
          disabled={salvando}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <h2 className="titulo-degrade mb-2 pr-10 text-2xl font-bold tracking-tight">
          {compra ? "Editar Compra Parcelada" : "Editar Transação"}
        </h2>

        <div className="mb-4">
          <label htmlFor="input-descricao" className="mb-1.5 block text-sm font-semibold text-texto-suave">
            Descrição
          </label>

          <input id="input-descricao" {...erros.marcar("input-descricao")} className={classeCampo} value={descricao} onChange={(e) => setDescricao(e.target.value)} />
          {erros.mensagem("input-descricao")}
        </div>

        <div className="mb-4">
          <label htmlFor="input-valor" className="mb-1.5 block text-sm font-semibold text-texto-suave">
            {compra ? "Valor total" : "Valor"}
          </label>

          <CampoValor id="input-valor" {...travado} {...erros.marcar("input-valor")} className={classeCampo} valor={valor} onMudar={setValor} />
          {erros.mensagem("input-valor")}
        </div>

        <div className="mb-4">
          <label htmlFor="input-data" className="mb-1.5 block text-sm font-semibold text-texto-suave">
            {compra ? "Data da compra" : ehDevolucao ? "Data em que o dinheiro voltou" : "Data"}
          </label>

          <input id="input-data" {...travado} {...erros.marcar("input-data")} type="date" max={compra ? dayjs().format("YYYY-MM-DD") : undefined} className={classeCampo} value={data} onChange={(e) => setData(e.target.value)} />
          {erros.mensagem("input-data")}
        </div>

        {compra ? (
          <>
            {campoCategoria}

            <div className="mb-4">
              <label htmlFor="parcelas-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                Quantidade de parcelas
              </label>

              <select
                id="parcelas-edit"
                {...travado}
                {...erros.marcar("parcelas-edit")}
                className={classeCampo}
                value={quantidadeParcelas}
                onChange={(e) => setQuantidadeParcelas(e.target.value)}
              >
                {Array.from({ length: 59 }, (_, i) => i + 2).map((qtd) => (
                  <option key={qtd} value={qtd}>
                    {qtd}x
                  </option>
                ))}
              </select>
              {erros.mensagem("parcelas-edit")}
            </div>

            <div className="mb-4">
              <label htmlFor="cartao-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                Cartão de crédito
              </label>

              <select
                id="cartao-edit"
                {...travado}
                {...erros.marcar("cartao-edit")}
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
              {erros.mensagem("cartao-edit")}
            </div>

            {temParcelaPaga && (
              <p id="motivo-travado" className="mb-4 text-sm text-texto-suave">
                Esta compra já tem parcela paga, então só dá para mudar a descrição e a categoria. Para mudar o resto, desfaça antes o pagamento das parcelas.
              </p>
            )}
          </>
        ) : (
          <>
            <div className="mb-4">
              <label htmlFor="tipo-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                Tipo
              </label>

              <select
                id="tipo-edit"
                {...erros.marcar("tipo-edit")}
                className={classeCampo}
                value={tipo}
                onChange={(e) => {
                  const novoTipo = e.target.value === "" ? "" : Number(e.target.value) as TipoTransacao;

                  setTipo(novoTipo);

                  setCategoriaId("");

                  setFormaPagamento("");

                  setCartaoId("");

                  if (novoTipo !== TipoTransacao.Despesa) setDevolucao(false);
                }}
              >
                <option value="">Selecione</option>

        <option value={1}>Receita</option>

                <option value={2}>Despesa</option>

                <option value={3}>Investimento</option>
              </select>
            </div>

            {campoCategoria}

            {mostraQuantidade && (
              <div className="mb-4">
                <CampoQuantidade
                  id="quantidade-edit"
                  className={classeCampo}
                  valor={quantidade}
                  onMudar={setQuantidade}
                  erros={erros}
                  venda={ehVendaEscolhida ? { transacoes, id: transacao?.id, descricao, data, valor: lerValor(valor) } : null}
                />
              </div>
            )}

            {tipo === 2 && (
              <div className="mb-4">
                <span id="forma-pagamento-edit" className="mb-2 block text-sm font-semibold text-texto-suave">
                  {ehDevolucao ? "Onde o dinheiro voltou?" : "Como você pagou?"}
                </span>

                <div id="forma-pagamento-edit-grupo" role="group" aria-labelledby="forma-pagamento-edit" {...erros.marcar("forma-pagamento-edit-grupo")} className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      erros.limpar("forma-pagamento-edit-grupo");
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
                    onClick={() => {
                      erros.limpar("forma-pagamento-edit-grupo");
                      setFormaPagamento("cartao");
                    }}
                    className={`rounded-xl border px-4 py-3 text-sm font-semibold transition ${
                      formaPagamento === "cartao"
                        ? "border-tinta bg-espuma text-texto ring-2 ring-tinta/20"
                        : "border-borda bg-superficie text-texto-suave hover:border-borda"
                    }`}
                  >
                    Cartão de crédito
                  </button>
                </div>
                {erros.mensagem("forma-pagamento-edit-grupo")}
              </div>
            )}

            {tipo === 2 && (
              <div className="mb-4">
                <CaixaDevolucao
                  id="devolucao-edit"
                  marcada={ehDevolucao}
                  noCartao={formaPagamento === "cartao"}
                  onMudar={(marcada) => {
                    setDevolucao(marcada);
                    if (marcada) setQuantidadeParcelas("1");
                  }}
                />
              </div>
            )}

            {tipo === 2 && formaPagamento === "cartao" && (
              <>
                {!ehDevolucao && (
                <div className="mb-4">
                  <div className="mb-1.5 flex items-center gap-1 text-texto-suave">
                    <label htmlFor="parcelas-normal-edit" className="text-sm font-semibold">
                      Parcelas
                    </label>
                    <Informacao sobre="as parcelas">Escolher 2 ou mais parcelas transforma esta despesa em uma compra parcelada.</Informacao>
                  </div>

                  <select
                    id="parcelas-normal-edit"
                    className={classeCampo}
                    value={quantidadeParcelas}
                    onChange={(e) => setQuantidadeParcelas(e.target.value)}
                  >
                    <option value="1">À vista (1x)</option>

                    {Array.from({ length: 59 }, (_, i) => i + 2).map((qtd) => (
                      <option key={qtd} value={qtd}>
                        {qtd}x
                      </option>
                    ))}
                  </select>
                </div>
                )}

                <div className="mb-4">
                  <label htmlFor="cartao-edit" className="mb-1.5 block text-sm font-semibold text-texto-suave">
                    Cartão de crédito
                  </label>

                  <select
                    id="cartao-edit"
                    {...erros.marcar("cartao-edit")}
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
                  {erros.mensagem("cartao-edit")}
                </div>
              </>
            )}
          </>
        )}

        <div className="flex justify-center gap-2">
          <Button tipo="submit" label={salvando ? "Salvando..." : "Salvar"} variant="saveModal" disabled={salvando} />

          <Button
            onClick={fechar}
            label="Cancelar"
            variant="cancelModal"
          />
        </div>
      </form>
      {confirmacao}
    </div>,
    document.body,
  );
}
