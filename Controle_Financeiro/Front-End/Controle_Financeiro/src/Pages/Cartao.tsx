import { useTitulo } from "../Utils/useTitulo";
import { Brilho } from "../Components/Brilho";
import { Fragment, useEffect, useState, type FormEvent, type ReactNode } from "react";
import toast from "react-hot-toast";
import axios from "axios";
import { CLASSE_ACAO, CLASSE_ACAO_PERIGO } from "../Components/Button";
import { CardSecao } from "../Components/CardSecao";
import { Entrada } from "../Components/Entrada";
import { IconeFatura } from "../Components/IconesSecao";
import { IconeCartao } from "../Components/IconeCartao";
import { ModalExcluir } from "../Components/ModalExcluir";
import { Pagina } from "../Components/Pagina";
import { BotaoVoltar } from "../Components/BotaoVoltar";
import { useDialogo } from "../Utils/useDialogo";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { criarCartao, consultarCartoes, alterarCartao, deletarCartao, type CartaoRequest, type CartaoResponse } from "../Services/CartaoService";

import { CARTOES_DISPONIVEIS, imagemDoCartao } from "../Utils/imagemDoCartao";
import { CampoValor } from "../Components/CampoValor";
import { Informacao } from "../Components/Informacao";
import { formatarValor } from "../Utils/formatarValor";
import { lerValor, VALOR_INVALIDO } from "../Utils/lerValor";
import { valorParaCampo } from "../Utils/valorEmReais";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";


const ITENS_POR_PAGINA = 4;

export default function Cartao() {
  useTitulo("Gerenciar cartões");
  const { oculto } = useValoresVisiveis();
  const [cartoes, setCartoes] = useState<CartaoResponse[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);

  const [nome, setNome] = useState("");
  const [imagem, setImagem] = useState("");
  const [diaFechamento, setDiaFechamento] = useState("");
  const [diaVencimento, setDiaVencimento] = useState("");
  const [limite, setLimite] = useState("");

  const [cartaoEditando, setCartaoEditando] = useState<CartaoResponse | null>(null);
  const [cartaoExcluindo, setCartaoExcluindo] = useState<CartaoResponse | null>(null);

  const [modalFormularioAberto, setModalFormularioAberto] = useState(false);
  const [iniciais, setIniciais] = useState(FORMULARIO_VAZIO);
  const erros = useErrosDosCampos();
  const formulario = { nome, imagem, diaFechamento, diaVencimento, limite };
  const alterado = (Object.keys(formulario) as (keyof typeof formulario)[]).some((campo) => formulario[campo] !== iniciais[campo]);
  const [paginaAtual, setPaginaAtual] = useState(1);

  async function carregarCartoes() {
    try {
      const dados = await consultarCartoes();
      setCartoes(dados);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status !== 401) {
        toast.error(error.response?.data?.mensagem || "Não foi possível carregar os cartões. Atualize a página.");
      }
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    async function carregarAoAbrir() {
      await carregarCartoes();
    }

    carregarAoAbrir();
  }, []);

  function limparFormulario() {
    setNome("");
    setImagem("");
    setDiaFechamento("");
    setDiaVencimento("");
    setLimite("");
    setCartaoEditando(null);
  }

  function abrirCadastro() {
    limparFormulario();
    setIniciais(FORMULARIO_VAZIO);
    erros.conferir([]);
    setModalFormularioAberto(true);
  }

  function abrirEdicao(cartao: CartaoResponse) {
    setCartaoEditando(cartao);
    setNome(cartao.nome);
    setImagem(cartao.imagem);
    setDiaFechamento(String(cartao.diaFechamento));
    setDiaVencimento(String(cartao.diaVencimento));
    const limiteNoCampo = cartao.limite ? valorParaCampo(cartao.limite) : "";
    setLimite(limiteNoCampo);
    setIniciais({
      nome: cartao.nome,
      imagem: cartao.imagem,
      diaFechamento: String(cartao.diaFechamento),
      diaVencimento: String(cartao.diaVencimento),
      limite: limiteNoCampo,
    });
    erros.conferir([]);
    setModalFormularioAberto(true);
  }

  function fecharFormulario() {
    setModalFormularioAberto(false);
    limparFormulario();
  }

  async function salvarCartao(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const fechamento = Number(diaFechamento);
    const vencimento = Number(diaVencimento);

    const diaInvalido = (texto: string, dia: number) => texto.trim() === "" || !Number.isInteger(dia) || dia < 1 || dia > 31;
    const comErro = erros.conferir([
      ["cartao-nome", !nome.trim() && "Escreva o nome do cartão."],
      ["cartao-imagem", !imagem && "Escolha a imagem do cartão."],
      ["cartao-fechamento", diaInvalido(diaFechamento, fechamento) && "Escreva um dia de 1 a 31."],
      ["cartao-vencimento", diaInvalido(diaVencimento, vencimento) && "Escreva um dia de 1 a 31."],
      // Vazio é sem limite; "R$ 0,00" também.
      ["cartao-limite", limite.trim() !== "" && /[1-9]/.test(limite) && lerValor(limite) === null && VALOR_INVALIDO],
    ]);
    if (comErro) return;

    const dados: CartaoRequest = {
      nome: nome.trim(),
      imagem,
      diaFechamento: fechamento,
      diaVencimento: vencimento,
      limite: lerValor(limite),
    };

    try {
      setSalvando(true);

      if (cartaoEditando) {
        await alterarCartao(cartaoEditando.id, dados);
        toast.success("Cartão salvo.");
      } else {
        await criarCartao(dados);
        toast.success("Cartão salvo.");
      }

      fecharFormulario();
      setPaginaAtual(1);
      setCarregando(true);
      await carregarCartoes();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.mensagem || "Não foi possível salvar o cartão. Tente de novo.");
      } else {
        toast.error("Não foi possível salvar o cartão. Tente de novo.");
      }
    } finally {
      setSalvando(false);
    }
  }

  async function confirmarExclusao(cartao: CartaoResponse) {
    try {
      await deletarCartao(cartao.id);
      toast.success("Cartão excluído.");

      const novaLista = cartoes.filter((outro) => outro.id !== cartao.id);

      setCartoes(novaLista);

      const totalPaginas = Math.max(1, Math.ceil(novaLista.length / ITENS_POR_PAGINA));

      if (paginaAtual > totalPaginas) {
        setPaginaAtual(totalPaginas);
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.mensagem || "Não foi possível excluir o cartão. Tente de novo.");
      } else {
        toast.error("Não foi possível excluir o cartão. Tente de novo.");
      }
    }
  }

  const totalPaginas = Math.max(1, Math.ceil(cartoes.length / ITENS_POR_PAGINA));

  const cartoesPaginados = cartoes.slice((paginaAtual - 1) * ITENS_POR_PAGINA, paginaAtual * ITENS_POR_PAGINA);

  return (
    <Fragment>
      <Pagina>
      <h1 className="sr-only text-white">Gerenciar cartões</h1>
        <BotaoVoltar seNaoHouver="/?aba=cartoes" />
        <Entrada>
          <CardSecao
            titulo="Cartões"
            icone={<IconeFatura />}
            acoes={
              <button
                type="button"
                onClick={abrirCadastro}
                className="botao-cheio rounded-lg bg-tinta px-5 py-2.5 font-medium text-white transition hover:bg-tinta-escura"
              >
                + Novo cartão
              </button>
            }
          >

            {carregando ? (
              <div className="py-10 text-center text-texto-suave">Carregando cartões...</div>
            ) : cartoes.length === 0 ? (
              <div className="rounded-lg border border-dashed border-borda px-4 py-10 text-center">
                <p className="font-medium text-texto">Nenhum cartão cadastrado.</p>
                <p className="mt-2 text-sm text-texto-suave">Clique em "Novo cartão" para cadastrar o primeiro.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {cartoesPaginados.map((cartao) => (
                  <article
                    key={cartao.id}
                    className="flex flex-col gap-4 rounded-lg border border-borda bg-superficie p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
                      <Brilho>
                        {imagemDoCartao(cartao.imagem) ? (
                          <div className="flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-espuma sm:h-20 sm:w-32">
                            <img
                              src={imagemDoCartao(cartao.imagem)}
                              alt={`Cartão ${cartao.nome}`}
                              className="h-full w-full object-contain"
                              onError={(event) => {
                                event.currentTarget.style.display = "none";
                              }}
                            />
                          </div>
                        ) : (
                          <IconeCartao className="h-16 w-24 rounded-lg sm:h-20 sm:w-32" />
                        )}
                      </Brilho>

                      <div className="min-w-0">
                        <h3 className="wrap-break-word text-lg font-semibold text-texto">{cartao.nome}</h3>
                        <p className="mt-1 text-sm text-texto-suave">Fechamento: dia {cartao.diaFechamento}</p>
                        <p className="text-sm text-texto-suave">Vencimento: dia {cartao.diaVencimento}</p>
                        {cartao.limite ? <p className="text-sm text-texto-suave">Limite: {formatarValor(cartao.limite, { oculto })}</p> : null}
                      </div>
                    </div>

                    <div className="flex shrink-0 gap-2">
                      <button
                        type="button"
                        onClick={() => abrirEdicao(cartao)}
                        className={CLASSE_ACAO}
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => setCartaoExcluindo(cartao)}
                        className={CLASSE_ACAO_PERIGO}
                      >
                        Excluir
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {!carregando && cartoes.length > ITENS_POR_PAGINA && (
              <div className="mt-6 flex items-center justify-center gap-4">
                <button
                  type="button"
                  disabled={paginaAtual === 1}
                  onClick={() => setPaginaAtual((pagina) => pagina - 1)}
                  className="rounded-lg border border-borda px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Anterior
                </button>

                <span className="text-sm text-texto-suave">
                  Página {paginaAtual} de {totalPaginas}
                </span>

                <button
                  type="button"
                  disabled={paginaAtual === totalPaginas}
                  onClick={() => setPaginaAtual((pagina) => pagina + 1)}
                  className="rounded-lg border border-borda px-4 py-2 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Próxima
                </button>
              </div>
            )}
          </CardSecao>
        </Entrada>
      </Pagina>

      {modalFormularioAberto && (
        <JanelaDoCartao titulo={cartaoEditando ? "Editar cartão" : "Novo cartão"} alterado={alterado} ocupado={salvando} onFechar={fecharFormulario}>
          {(fechar) => (
            <form noValidate onSubmit={salvarCartao} onChange={erros.aoMudar} className="space-y-4">
              <div>
                <label htmlFor="cartao-nome" className="mb-1 block text-sm font-medium text-texto-suave">
                  Nome do cartão
                </label>
                <input
                  id="cartao-nome"
                  {...erros.marcar("cartao-nome")}
                  type="text"
                  value={nome}
                  onChange={(event) => setNome(event.target.value)}
                  maxLength={100}
                  placeholder="Ex.: Nubank"
                  className={CLASSE_CAMPO_DO_CARTAO}
                />
                {erros.mensagem("cartao-nome")}
              </div>

              <div>
                <label htmlFor="cartao-imagem" className="mb-1 block text-sm font-medium text-texto-suave">
                  Imagem do cartão
                </label>
                <select
                  id="cartao-imagem"
                  {...erros.marcar("cartao-imagem")}
                  value={imagem}
                  onChange={(event) => {
                    setImagem(event.target.value);

                    const cartaoSelecionado = CARTOES_DISPONIVEIS.find((cartao) => cartao.imagem === event.target.value);

                    // Sugere o nome do banco só se o campo está vazio ou ainda tem o nome sugerido antes: não apaga o que a pessoa digitou.
                    const nomeFoiSugerido = nome.trim() === "" || CARTOES_DISPONIVEIS.some((cartao) => cartao.nome === nome);
                    if (cartaoSelecionado && !cartaoEditando && nomeFoiSugerido) {
                      setNome(cartaoSelecionado.nome);
                    }
                  }}
                  className={CLASSE_CAMPO_DO_CARTAO}
                >
                  <option value="">Selecione uma imagem</option>
                  {CARTOES_DISPONIVEIS.map((cartao) => (
                    <option key={cartao.imagem} value={cartao.imagem}>
                      {cartao.nome}
                    </option>
                  ))}
                </select>
                {erros.mensagem("cartao-imagem")}

                {imagem && (
                  <div className="mt-3 flex h-28 items-center justify-center rounded-lg bg-espuma p-3">
                    <img
                      src={imagemDoCartao(imagem)}
                      alt="Prévia do cartão"
                      className="h-full max-w-full object-contain"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex items-center gap-1 text-texto-suave">
                    <label htmlFor="cartao-fechamento" className="text-sm font-medium text-texto-suave">
                      Dia de fechamento
                    </label>
                    <Informacao sobre="Dia de fechamento" id="ajuda-fechamento">
                      O dia em que a fatura fecha. Está na fatura ou no app do banco.
                    </Informacao>
                  </div>
                  <input
                    id="cartao-fechamento"
                    type="number"
                    min={1}
                    max={31}
                    value={diaFechamento}
                    onChange={(event) => setDiaFechamento(event.target.value)}
                    placeholder="Ex.: 20"
                    aria-describedby="ajuda-fechamento"
                    {...erros.marcar("cartao-fechamento", "ajuda-fechamento")}
                    className={CLASSE_CAMPO_DO_CARTAO}
                  />
                  {erros.mensagem("cartao-fechamento")}
                </div>

                <div>
                  <div className="mb-1 flex items-center gap-1 text-texto-suave">
                    <label htmlFor="cartao-vencimento" className="text-sm font-medium text-texto-suave">
                      Dia de vencimento
                    </label>
                    <Informacao sobre="Dia de vencimento" id="ajuda-vencimento">
                      O último dia para pagar a fatura.
                    </Informacao>
                  </div>
                  <input
                    id="cartao-vencimento"
                    type="number"
                    min={1}
                    max={31}
                    value={diaVencimento}
                    onChange={(event) => setDiaVencimento(event.target.value)}
                    placeholder="Ex.: 27"
                    aria-describedby="ajuda-vencimento"
                    {...erros.marcar("cartao-vencimento", "ajuda-vencimento")}
                    className={CLASSE_CAMPO_DO_CARTAO}
                  />
                  {erros.mensagem("cartao-vencimento")}
                </div>

                <div className="sm:col-span-2">
                  <div className="mb-1 flex items-center gap-1 text-texto-suave">
                    <label htmlFor="cartao-limite" className="text-sm font-medium text-texto-suave">
                      Limite do cartão (opcional)
                    </label>
                    <Informacao sobre="Limite do cartão" id="ajuda-limite">
                      Com ele, a aba Cartões mostra quanto do limite está usado e quanto está livre.
                    </Informacao>
                  </div>
                  <CampoValor
                    id="cartao-limite"
                    valor={limite}
                    onMudar={(novo) => {
                      setLimite(novo);
                      erros.limpar("cartao-limite");
                    }}
                    aria-describedby="ajuda-limite"
                    {...erros.marcar("cartao-limite", "ajuda-limite")}
                    className={CLASSE_CAMPO_DO_CARTAO}
                  />
                  {erros.mensagem("cartao-limite")}
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={fechar}
                  disabled={salvando}
                  className="botao-contorno rounded-lg border border-borda px-5 py-2.5 font-medium text-texto-suave transition hover:bg-espuma disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={salvando}
                  className="botao-cheio rounded-lg bg-tinta px-5 py-2.5 font-medium text-white transition hover:bg-tinta-escura disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {salvando ? "Salvando..." : cartaoEditando ? "Salvar alterações" : "Cadastrar cartão"}
                </button>
              </div>
            </form>
          )}
        </JanelaDoCartao>
      )}

      {cartaoExcluindo && (
        <ModalExcluir titulo={`Excluir o cartão "${cartaoExcluindo.nome}"?`} onFechar={() => setCartaoExcluindo(null)} onConfirmar={() => void confirmarExclusao(cartaoExcluindo)}>
          Só dá para excluir um cartão que não tem nenhuma compra.
        </ModalExcluir>
      )}
    </Fragment>
  );
}

const FORMULARIO_VAZIO = { nome: "", imagem: "", diaFechamento: "", diaVencimento: "", limite: "" };

const CLASSE_CAMPO_DO_CARTAO = `w-full rounded-lg border border-borda bg-superficie px-3 py-2 outline-none focus:ring-2 focus:ring-tinta/30 ${CLASSE_CAMPO_COM_ERRO}`;

interface JanelaDoCartaoProps {
  titulo: string;
  alterado: boolean;
  ocupado: boolean;
  onFechar: () => void;
  /** O formulário, que recebe o `fechar` para o Cancelar (ele pergunta antes de descartar). */
  children: (fechar: () => void) => ReactNode;
}

/** Janela de cadastro e edição de cartão, com o comportamento de toda janela do site. */
function JanelaDoCartao({ titulo, alterado, ocupado, onFechar, children }: JanelaDoCartaoProps) {
  const { dialogo, fechar, confirmacao } = useDialogo({ onFechar, ocupado, alterado });

  return (
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-cartao"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 outline-none"
    >
      <div className="my-auto w-full max-w-lg rounded-xl bg-superficie p-6 shadow-xl">
        <div className="mb-6 flex items-center justify-between gap-4">
          <h2 id="titulo-cartao" className="titulo-degrade text-2xl font-semibold">
            {titulo}
          </h2>

          <button
            type="button"
            onClick={fechar}
            disabled={ocupado}
            aria-label="Fechar formulário"
            className="alvo-toque rounded-lg px-3 py-1 text-2xl text-texto-suave hover:bg-espuma disabled:opacity-40"
          >
            ×
          </button>
        </div>
        {children(fechar)}
      </div>
      {confirmacao}
    </div>
  );
}
