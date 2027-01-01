import { memo, useCallback, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import dayjs from "dayjs";
import toast from "react-hot-toast";

import { consultarCartoes } from "../Services/CartaoService";
import { consultarCategoria } from "../Services/CategoriaService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { descartarRespostas } from "../Services/respostasRecentes";
import { importarTransacoes, listarTransacoes } from "../Services/TransacaoService";
import { classeTextoDoTipo } from "../theme/coresDoTipo";
import type { CategoriaResponse } from "../Types/CategoriaResponse";
import { TipoTransacao } from "../Types/TipoTransacao";
import { ErroExtrato, lerExtrato, type Extrato } from "../Utils/extrato";
import { formatarValor } from "../Utils/formatarValor";
import { FINALIDADE_DO_TIPO, montarLinhas, sugerirCategoria, sugerirCategoriaDaDevolucao, type DadosDaConta, type LinhaExtrato } from "../Utils/linhasDoExtrato";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { useDialogo } from "../Utils/useDialogo";
import { Informacao } from "./Informacao";

const CLASSE_CAMPO =
  "w-full min-w-0 rounded-lg border border-borda bg-superficie px-2.5 py-2 text-sm text-texto outline-none transition focus:border-tinta focus:ring-4 focus:ring-tinta/15 disabled:bg-espuma disabled:text-texto-suave";

const TIPOS = [
  { valor: TipoTransacao.Receita, nome: "Receita", plural: "Receitas" },
  { valor: TipoTransacao.Despesa, nome: "Despesa", plural: "Despesas" },
  { valor: TipoTransacao.Investimento, nome: "Investimento", plural: "Investimentos" },
];

/** Tipos da linha na conferência. A devolução é uma despesa marcada como dinheiro devolvido. */
const TIPOS_DA_LINHA = [...TIPOS.map(({ valor, nome }) => ({ valor: String(valor), nome })), { valor: "devolucao", nome: "Devolução" }];

const tipoDaLinha = ({ tipo, devolucao }: Pick<LinhaExtrato, "tipo" | "devolucao">) => (devolucao ? "devolucao" : String(tipo));

function lerTipoDaLinha(valor: string): Pick<LinhaExtrato, "tipo" | "devolucao"> {
  return valor === "devolucao" ? { tipo: TipoTransacao.Despesa, devolucao: true } : { tipo: Number(valor) as TipoTransacao, devolucao: false };
}

interface ArquivoLido {
  nome: string;
  extrato: Extrato;
  dados: DadosDaConta;
}

interface ModalImportarProps {
  onFechar: () => void;
  onImportou: () => void;
}

/** Lê um extrato OFX ou CSV no navegador, mostra as linhas para conferir e lança as escolhidas. */
export function ModalImportar({ onFechar, onImportou }: ModalImportarProps) {
  const [arquivo, setArquivo] = useState<ArquivoLido | null>(null);
  /** "conta", o id de um cartão ou "" enquanto a pessoa não escolhe o cartão. */
  const [origem, setOrigem] = useState("");
  const [linhas, setLinhas] = useState<LinhaExtrato[]>([]);
  const [erro, setErro] = useState<string | null>(null);
  const [ocupado, setOcupado] = useState<"lendo" | "importando" | null>(null);
  const { dialogo, fechar, confirmacao } = useDialogo({ onFechar, alterado: linhas.length > 0, ocupado: ocupado !== null });

  async function escolherArquivo(escolhido: File) {
    setErro(null);
    setOcupado("lendo");
    try {
      const extrato = await lerExtrato(escolhido);
      // Sempre do servidor: com uma lista antiga, um lançamento repetido passaria sem aviso.
      descartarRespostas();
      const [transacoes, compras, categorias, cartoes] = await Promise.all([
        listarTransacoes(),
        listarComprasParceladas(),
        consultarCategoria(),
        consultarCartoes(),
      ]);
      const lido = { nome: escolhido.name, extrato, dados: { transacoes, compras, categorias, cartoes } };
      if (extrato.cartao && cartoes.length === 0) {
        setErro("Este arquivo é de um cartão. Cadastre o cartão na aba Cartões antes de importar.");
        return;
      }
      await prepararLinhas(lido, !extrato.cartao ? "conta" : cartoes.length === 1 ? String(cartoes[0].id) : "");
      setArquivo(lido);
    } catch (error) {
      if (error instanceof ErroExtrato) {
        setErro(error.message);
      } else {
        console.error(error);
        setErro(mensagemErroApi(error, "Não foi possível ler o arquivo. Tente de novo."));
      }
    } finally {
      setOcupado(null);
    }
  }

  async function prepararLinhas({ extrato, dados }: ArquivoLido, novaOrigem: string) {
    const cartaoId = novaOrigem === "conta" ? null : Number(novaOrigem);
    const novas = novaOrigem ? await montarLinhas(extrato, cartaoId, dados, dayjs().format("YYYY-MM-DD")) : [];
    setLinhas(novas);
    setOrigem(novaOrigem);
  }

  const dados = arquivo?.dados;
  const alterar = useCallback(
    (identificador: string, mudanca: Partial<LinhaExtrato>) =>
      setLinhas((atuais) =>
        atuais.map((linha) => {
          if (linha.identificador !== identificador) return linha;
          const nova = { ...linha, ...mudanca };
          // A categoria é de um tipo só, então trocar o tipo pede outra.
          if (dados && (nova.tipo !== linha.tipo || nova.devolucao !== linha.devolucao)) {
            nova.categoriaId = nova.devolucao ? sugerirCategoriaDaDevolucao(nova.descricao, dados) : sugerirCategoria(nova.descricao, nova.tipo, dados);
          }
          return nova;
        }),
      ),
    [dados],
  );

  const escolhidas = linhas.filter((linha) => linha.escolhida);
  const semCategoria = escolhidas.filter((linha) => linha.categoriaId === null);

  function usarNasSemCategoria(categoriaId: number) {
    const finalidade = dados?.categorias.find((categoria) => categoria.id === categoriaId)?.finalidade;
    setLinhas((atuais) =>
      atuais.map((linha) =>
        linha.escolhida && linha.categoriaId === null && FINALIDADE_DO_TIPO[linha.tipo] === finalidade ? { ...linha, categoriaId } : linha,
      ),
    );
  }

  async function importar() {
    const cartaoId = origem === "conta" ? null : Number(origem);
    setErro(null);
    setOcupado("importando");
    try {
      const { importadas, repetidas } = await importarTransacoes(
        escolhidas.map(({ identificador, data, descricao, valor, tipo, devolucao, categoriaId }) => ({
          identificador,
          data,
          descricao,
          valor,
          tipo,
          categoriaId: categoriaId!,
          // Só despesa pode estar em um cartão.
          cartaoId: tipo === TipoTransacao.Despesa ? cartaoId : null,
          ...(devolucao && tipo === TipoTransacao.Despesa && { devolucao: true }),
        })),
      );
      const jaEstavam = repetidas > 0 ? ` ${contar(repetidas, "já estava importada", "já estavam importadas")}.` : "";
      toast.success(`${contar(importadas, "transação importada", "transações importadas")}.${jaEstavam}`);
      onImportou();
      onFechar();
    } catch (error) {
      console.error(error);
      setErro(mensagemErroApi(error, "Não foi possível importar. Nenhuma transação foi gravada."));
      setOcupado(null);
    }
  }

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Importar extrato"
      className="fixed inset-0 z-1000 flex items-center justify-center bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <div
        className={`relative flex max-h-[92vh] w-full flex-col rounded-2xl border border-superficie/60 bg-superficie shadow-2xl ${arquivo ? "max-w-5xl" : "max-w-md"}`}
      >
        <button
          type="button"
          aria-label="Fechar"
          onClick={fechar}
          disabled={ocupado !== null}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="min-h-0 overflow-y-auto p-5 sm:p-7">
          <div className="flex items-center gap-1 pr-10 text-texto-suave">
            <h2 className="titulo-degrade text-2xl font-bold tracking-tight">{arquivo ? "Conferir extrato" : "Importar extrato"}</h2>
            {!arquivo && (
              <Informacao sobre="o extrato">
                <span className="block">Baixe o extrato ou a fatura no site ou no app do seu banco, no formato OFX ou CSV. Você confere tudo antes de importar.</span>
                <span className="mt-2 block">O arquivo é lido no seu aparelho. Só as linhas que você escolher são enviadas.</span>
              </Informacao>
            )}
          </div>

          {!arquivo && (
            <>
              <label className="botao-cheio mt-5 flex cursor-pointer items-center justify-center rounded-xl bg-tinta px-4 py-3 text-sm font-semibold text-white transition focus-within:ring-4 focus-within:ring-tinta/30 hover:bg-tinta-escura has-disabled:cursor-not-allowed has-disabled:opacity-50">
                {ocupado ? "Lendo..." : "Escolher arquivo OFX ou CSV"}
                {/* Sem "accept": alguns celulares não conhecem .ofx e deixariam o arquivo apagado. */}
                <input
                  type="file"
                  className="sr-only"
                  disabled={ocupado !== null}
                  onChange={(e) => {
                    const escolhido = e.target.files?.[0];
                    // Limpar permite escolher de novo o mesmo arquivo depois de um erro.
                    e.target.value = "";
                    if (escolhido) escolherArquivo(escolhido);
                  }}
                />
              </label>
            </>
          )}

          {arquivo && (
            <>
              <p className="mt-1 text-sm break-words text-texto-suave">
                {arquivo.nome} · {contar(arquivo.extrato.linhas.length, "linha", "linhas")}
                {arquivo.extrato.ignoradas > 0 && ` · ${contar(arquivo.extrato.ignoradas, "ignorada por não ter", "ignoradas por não terem")} data ou valor`}
              </p>

              <div className="mt-4 grid gap-3 rounded-xl bg-espuma p-3 sm:grid-cols-2">
                <label className="text-sm font-semibold text-texto-suave">
                  <span className="mb-1.5 block">De onde são as transações</span>
                  <select className={CLASSE_CAMPO} value={origem} disabled={ocupado !== null} onChange={(e) => prepararLinhas(arquivo, e.target.value)}>
                    {origem === "" && <option value="">Escolha o cartão</option>}
                    {!arquivo.extrato.cartao && <option value="conta">Conta do banco</option>}
                    {arquivo.dados.cartoes.map((cartao) => (
                      <option key={cartao.id} value={cartao.id}>
                        Cartão {cartao.nome}
                      </option>
                    ))}
                  </select>
                </label>
                {semCategoria.length > 0 && (
                  <label className="text-sm font-semibold text-texto-suave">
                    <span className="mb-1.5 block">{contar(semCategoria.length, "linha sem categoria", "linhas sem categoria")}</span>
                    <select className={CLASSE_CAMPO} value="" disabled={ocupado !== null} onChange={(e) => usarNasSemCategoria(Number(e.target.value))}>
                      <option value="">Escolha uma para todas</option>
                      {TIPOS.filter(({ valor }) => semCategoria.some((linha) => linha.tipo === valor)).map(({ valor, plural }) => (
                        <optgroup key={valor} label={plural}>
                          {arquivo.dados.categorias
                            .filter((categoria) => categoria.finalidade === FINALIDADE_DO_TIPO[valor])
                            .map((categoria) => (
                              <option key={categoria.id} value={categoria.id}>
                                {categoria.descricao}
                              </option>
                            ))}
                        </optgroup>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              <ul className="mt-2 divide-y divide-borda">
                {linhas.map((linha) => (
                  <LinhaConferencia
                    key={linha.identificador}
                    linha={linha}
                    categorias={arquivo.dados.categorias}
                    desativada={ocupado !== null}
                    onAlterar={alterar}
                  />
                ))}
              </ul>
            </>
          )}

          {erro && !arquivo && <Erro mensagem={erro} />}
        </div>

        {arquivo && (
          <div className="border-t border-borda p-4 sm:px-7">
            {erro && <Erro mensagem={erro} />}
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={fechar}
                disabled={ocupado !== null}
                className="botao-contorno rounded-xl border border-borda px-4 py-3 text-sm font-semibold text-texto transition hover:bg-espuma disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={importar}
                disabled={ocupado !== null || escolhidas.length === 0 || semCategoria.length > 0}
                className="botao-cheio rounded-xl bg-tinta px-4 py-3 text-sm font-semibold text-white transition hover:bg-tinta-escura disabled:opacity-50"
              >
                {ocupado === "importando"
                  ? "Importando..."
                  : semCategoria.length > 0
                    ? `Falta a categoria em ${contar(semCategoria.length, "linha", "linhas")}`
                    : `Importar ${contar(escolhidas.length, "transação", "transações")}`}
              </button>
            </div>
          </div>
        )}
      </div>
      {confirmacao}
    </div>,
    document.body,
  );
}

function contar(quantidade: number, um: string, varios: string) {
  return `${quantidade} ${quantidade === 1 ? um : varios}`;
}

function Erro({ mensagem }: { mensagem: string }) {
  return (
    <p role="alert" className="my-3 rounded-xl bg-despesa/10 px-3.5 py-2.5 text-sm text-despesa">
      {mensagem}
    </p>
  );
}

interface LinhaConferenciaProps {
  linha: LinhaExtrato;
  categorias: CategoriaResponse[];
  desativada: boolean;
  onAlterar: (identificador: string, mudanca: Partial<LinhaExtrato>) => void;
}

/** Memorizada porque um extrato pode ter centenas de linhas, e digitar em uma não deve redesenhar as outras. */
const LinhaConferencia = memo(function LinhaConferencia({ linha, categorias, desativada, onAlterar }: LinhaConferenciaProps) {
  const { identificador, descricao, tipo, categoriaId, escolhida, bloqueada, aviso } = linha;
  const opcoes = useMemo(() => categorias.filter((categoria) => categoria.finalidade === FINALIDADE_DO_TIPO[tipo]), [categorias, tipo]);

  return (
    <li
      aria-label={descricao}
      className={`grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 py-3 md:grid-cols-[1.5rem_3rem_minmax(0,1fr)_8.5rem_11rem_7rem] ${bloqueada ? "opacity-60" : ""}`}
    >
      <input
        type="checkbox"
        aria-label={`Importar ${descricao}`}
        checked={escolhida}
        disabled={desativada || bloqueada}
        onChange={(e) => onAlterar(identificador, { escolhida: e.target.checked })}
        className="h-5 w-5 accent-tinta"
      />
      <span className="text-sm text-texto-suave">{dayjs(linha.data).format("DD/MM")}</span>
      <span className={`text-right text-sm font-bold whitespace-nowrap md:order-last ${linha.devolucao ? "text-receita" : classeTextoDoTipo(tipo)}`}>{formatarValor(linha.valor)}</span>
      <div className="col-span-2 col-start-2 min-w-0 md:col-span-1 md:col-start-auto">
        {escolhida ? (
          <input
            aria-label="Descrição"
            value={descricao}
            maxLength={100}
            disabled={desativada}
            onChange={(e) => onAlterar(identificador, { descricao: e.target.value })}
            className={CLASSE_CAMPO}
          />
        ) : (
          <span className="block text-sm font-semibold break-words text-texto">{descricao}</span>
        )}
        {aviso && <span className="mt-1 block text-xs text-aviso">{aviso}</span>}
      </div>
      {escolhida && (
        <div className="col-span-2 col-start-2 grid grid-cols-2 gap-2 md:contents">
          <select
            aria-label="Tipo"
            value={tipoDaLinha(linha)}
            disabled={desativada}
            onChange={(e) => onAlterar(identificador, lerTipoDaLinha(e.target.value))}
            className={CLASSE_CAMPO}
          >
            {TIPOS_DA_LINHA.map(({ valor, nome }) => (
              <option key={valor} value={valor}>
                {nome}
              </option>
            ))}
          </select>
          <select
            aria-label="Categoria"
            value={categoriaId ?? ""}
            disabled={desativada}
            aria-invalid={categoriaId === null}
            onChange={(e) => onAlterar(identificador, { categoriaId: Number(e.target.value) })}
            className={`${CLASSE_CAMPO} aria-invalid:border-despesa`}
          >
            {categoriaId === null && <option value="">Categoria</option>}
            {opcoes.map((categoria) => (
              <option key={categoria.id} value={categoria.id}>
                {categoria.descricao}
              </option>
            ))}
          </select>
        </div>
      )}
      {!escolhida && <span className="hidden md:col-span-2 md:block" />}
    </li>
  );
});
