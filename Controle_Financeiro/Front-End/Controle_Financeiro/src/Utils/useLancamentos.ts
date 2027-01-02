import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";

import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import { deletarCompraParcelada, deletarCompraParceladaAoSair, listarComprasParceladas } from "../Services/CompraParceladaService";
import { excluirPagamentoFatura, excluirPagamentoFaturaAoSair, listarPagamentosFatura, type PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
import { horaDosDados, temRespostaRecente } from "../Services/respostasRecentes";
import { excluirTransacoes, excluirTransacoesAoSair, listarTransacoes } from "../Services/TransacaoService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { mensagemErroCarregar } from "./mensagemErroApi";
import { contaAberta } from "./token";
import { guardarUltimosDados, lerUltimosDados } from "./ultimosDados";
import { semEscondidos, useExclusao } from "./useExclusao";
import { comCustoDasVendas } from "./precoMedio";

export interface Lancamentos {
  transacoes: TransacaoResponse[];
  comprasParceladas: CompraParceladaResponse[];
  cartoes: CartaoResponse[];
  /** Pagamentos de fatura registrados, de todos os cartões. */
  pagamentosFatura: PagamentoFaturaResponse[];
  /** 0 até a primeira resposta; muda a cada busca que chega. Listar as transações lança as recorrentes vencidas, então quem mostra as recorrentes espera por ela. */
  versao: number;
  /** Falso se alguma consulta falhou: a tela mostra o que chegou, mas um arquivo sairia incompleto. Nulo até a primeira resposta. */
  dadosCompletos: boolean | null;
  /** O que está na tela: nulo até haver algo, falso se falta uma parte. A cópia da última visita conta como tudo. */
  telaCompleta: boolean | null;
  /** Os dados na tela são da última visita e a resposta ainda não chegou. */
  atualizando: boolean;
  /** Se a última busca falhou e a tela ficou com dados anteriores, quando eles chegaram. */
  dadosDe: number | null;
  /** O que a última busca não trouxe: "Não foi possível carregar os cartões." Nulo quando veio tudo. */
  falha: string | null;
  /** Busca tudo de novo, depois de uma mudança. A promessa termina com a tela já atualizada e nunca falha: o erro vai para `falha`. */
  recarregar: () => Promise<void>;
  /** Busca de novo sem esconder o que está na tela, se os dados tiverem mais de 1 minuto. Se já houver uma busca em andamento, não faz outra. */
  atualizar: () => void;
  /** Tira as transações da lista e dos totais na hora, com "Desfazer"; a API só recebe a exclusão quando o prazo acaba. */
  excluir: (ids: number[]) => void;
  /** O mesmo para uma compra parcelada e para um pagamento de fatura. */
  excluirCompra: (id: number) => void;
  excluirPagamento: (id: number) => void;
}

/** Diz o que não veio. No 401 a pessoa já está indo para o login, então não há o que dizer. */
function descreverFalha(buscas: [PromiseSettledResult<unknown>, string][]): string | null {
  const falhas = buscas.flatMap(([resultado, nome]) => (resultado.status === "rejected" ? [{ erro: resultado.reason as unknown, nome }] : []));
  falhas.forEach(({ erro }) => console.error(erro));
  if (falhas.length === 0 || falhas.some(({ erro }) => axios.isAxiosError(erro) && erro.response?.status === 401)) return null;
  return mensagemErroCarregar(falhas[0].erro, `Não foi possível carregar ${falhas.length === 1 ? falhas[0].nome : "todos os dados da conta"}.`);
}

/** Transações, compras parceladas, cartões e pagamentos de fatura da conta. A página toda usa esta cópia, para a lista e os totais nunca discordarem. */
export function useLancamentos(): Lancamentos {
  const [copia] = useState(() => lerUltimosDados("lancamentos"));
  const [transacoes, setTransacoes] = useState<TransacaoResponse[]>(copia?.transacoes ?? []);
  const [comprasParceladas, setComprasParceladas] = useState<CompraParceladaResponse[]>(copia?.comprasParceladas ?? []);
  const [cartoes, setCartoes] = useState<CartaoResponse[]>(copia?.cartoes ?? []);
  const [pagamentosFatura, setPagamentosFatura] = useState<PagamentoFaturaResponse[]>(copia?.pagamentosFatura ?? []);
  // Hora da última resposta completa, desta visita ou da cópia.
  const [ultimaCompleta, setUltimaCompleta] = useState<number | null>(copia?.quando ?? null);
  // Voltando de outra tela em menos de 1 minuto, os dados já são os de agora.
  const [recentes] = useState(() => temRespostaRecente("/transacoes", "/CompraParcelada", "/Cartao", "/pagamentos-fatura"));
  const [versao, setVersao] = useState(0);
  const [dadosCompletos, setDadosCompletos] = useState<boolean | null>(null);

  const [falha, setFalha] = useState<string | null>(null);

  const { escondidos: transacoesEscondidas, excluir: excluirDasTransacoes } = useExclusao();
  const { escondidos: comprasEscondidas, excluir: excluirDasCompras } = useExclusao();
  const { escondidos: pagamentosEscondidos, excluir: excluirDosPagamentos } = useExclusao();

  const ultimaBusca = useRef(0);
  // Nulo quando não há busca em andamento.
  const buscaEmAndamento = useRef<Promise<void> | null>(null);

  const recarregar = useCallback((): Promise<void> => {
    const numero = ++ultimaBusca.current;
    const conta = contaAberta();

    async function buscar() {
      const [resultadoTransacoes, resultadoCompras, resultadoCartoes, resultadoPagamentos] = await Promise.allSettled([
        listarTransacoes(),
        listarComprasParceladas(),
        consultarCartoes(),
        listarPagamentosFatura(),
      ]);
      // Uma busca mais nova já começou: esta poderia trazer de volta algo que acabou de ser excluído. Quem espera por ela passa a esperar pela nova.
      if (numero !== ultimaBusca.current) {
        await buscaEmAndamento.current;
        return;
      }
      buscaEmAndamento.current = null;

      // O que falhou continua como estava na tela.
      if (resultadoTransacoes.status === "fulfilled") setTransacoes(resultadoTransacoes.value);
      if (resultadoCompras.status === "fulfilled") setComprasParceladas(resultadoCompras.value);
      if (resultadoCartoes.status === "fulfilled") setCartoes(resultadoCartoes.value);
      if (resultadoPagamentos.status === "fulfilled") setPagamentosFatura(resultadoPagamentos.value);
      setFalha(
        descreverFalha([
          [resultadoTransacoes, "as transações"],
          [resultadoCompras, "as compras parceladas"],
          [resultadoCartoes, "os cartões"],
          [resultadoPagamentos, "os pagamentos das faturas"],
        ]),
      );

      const completos =
        resultadoTransacoes.status === "fulfilled" &&
        resultadoCompras.status === "fulfilled" &&
        resultadoCartoes.status === "fulfilled" &&
        resultadoPagamentos.status === "fulfilled";
      setDadosCompletos(completos);
      if (completos) {
        const quando = horaDosDados(resultadoTransacoes.value, resultadoCompras.value, resultadoCartoes.value, resultadoPagamentos.value);
        setUltimaCompleta(quando);
        guardarUltimosDados(
          "lancamentos",
          {
            transacoes: resultadoTransacoes.value,
            comprasParceladas: resultadoCompras.value,
            cartoes: resultadoCartoes.value,
            pagamentosFatura: resultadoPagamentos.value,
          },
          conta,
          quando,
        );
      }
      setVersao((atual) => atual + 1);
    }

    const busca = buscar();
    buscaEmAndamento.current = busca;
    return busca;
  }, []);

  const atualizar = useCallback(() => {
    if (!buscaEmAndamento.current) void recarregar();
  }, [recarregar]);

  useEffect(() => {
    void recarregar();
  }, [recarregar]);

  const excluir = useCallback(
    (ids: number[]) => {
      const uma = ids.length === 1;
      excluirDasTransacoes(ids, {
        texto: uma ? "Transação excluída." : `${ids.length} transações excluídas.`,
        falha: uma ? "Não foi possível excluir a transação. Ela voltou para a lista." : "Não foi possível excluir as transações. Elas voltaram para a lista.",
        enviar: () => excluirTransacoes(ids),
        aoSair: () => excluirTransacoesAoSair(ids),
        depois: recarregar,
      });
    },
    [excluirDasTransacoes, recarregar],
  );

  const excluirCompra = useCallback(
    (id: number) =>
      excluirDasCompras([id], {
        texto: "Compra parcelada excluída.",
        falha: "Não foi possível excluir a compra parcelada. Ela voltou para a lista.",
        enviar: () => deletarCompraParcelada(id),
        aoSair: () => deletarCompraParceladaAoSair(id),
        depois: recarregar,
      }),
    [excluirDasCompras, recarregar],
  );

  const excluirPagamento = useCallback(
    (id: number) =>
      excluirDosPagamentos([id], {
        texto: "Pagamento excluído.",
        falha: "Não foi possível excluir o pagamento. Ele voltou para a fatura.",
        enviar: () => excluirPagamentoFatura(id),
        aoSair: () => excluirPagamentoFaturaAoSair(id),
        depois: recarregar,
      }),
    [excluirDosPagamentos, recarregar],
  );

  const transacoesVisiveis = useMemo(
    // O custo de cada venda depende de todas as compras do ativo, então é calculado depois de tirar as excluídas.
    () => comCustoDasVendas(semEscondidos(transacoes, transacoesEscondidas)),
    [transacoes, transacoesEscondidas],
  );
  const comprasVisiveis = useMemo(() => semEscondidos(comprasParceladas, comprasEscondidas), [comprasParceladas, comprasEscondidas]);
  const pagamentosVisiveis = useMemo(() => semEscondidos(pagamentosFatura, pagamentosEscondidos), [pagamentosFatura, pagamentosEscondidos]);

  return {
    transacoes: transacoesVisiveis,
    comprasParceladas: comprasVisiveis,
    cartoes,
    pagamentosFatura: pagamentosVisiveis,
    versao,
    dadosCompletos,
    telaCompleta: ultimaCompleta !== null || dadosCompletos,
    atualizando: versao === 0 && copia !== null && !recentes,
    dadosDe: dadosCompletos === false ? ultimaCompleta : null,
    falha,
    recarregar,
    atualizar,
    excluir,
    excluirCompra,
    excluirPagamento,
  };
}
