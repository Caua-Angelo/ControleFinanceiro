import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { listarPagamentosFatura, type PagamentoFaturaResponse } from "../Services/PagamentoFaturaService";
import { horaDosDados, temRespostaRecente } from "../Services/respostasRecentes";
import { listarTransacoes } from "../Services/TransacaoService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { enviarExclusaoPendente, excluirComDesfazer } from "./exclusaoComDesfazer";
import { mensagemErroCarregar } from "./mensagemErroApi";
import { contaAberta } from "./token";
import { guardarUltimosDados, lerUltimosDados } from "./ultimosDados";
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
  /** Busca tudo de novo, depois de uma mudança. A promessa termina com a tela já atualizada e nunca falha: o erro vira aviso. */
  recarregar: () => Promise<void>;
  /** Busca de novo sem esconder o que está na tela, se os dados tiverem mais de 1 minuto. Se já houver uma busca em andamento, não faz outra. */
  atualizar: () => void;
  /** Tira as transações da lista e dos totais na hora, com "Desfazer"; a API só recebe a exclusão quando o prazo acaba. */
  excluir: (ids: number[]) => void;
}

/** Com a mensagem como id, as consultas recusadas juntas pelo limite de uso mostram um aviso só. */
function avisarErroAoCarregar(error: unknown, mensagemPadrao: string) {
  console.error(error);
  // No 401 a pessoa já está indo para o login.
  if (axios.isAxiosError(error) && error.response?.status === 401) return;
  const mensagem = mensagemErroCarregar(error, mensagemPadrao);
  toast.error(mensagem, { id: mensagem });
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

  // Excluídas há pouco, ainda no prazo de desfazer ou esperando a API.
  const [escondidas, setEscondidas] = useState<ReadonlySet<number>>(() => new Set());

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
      else avisarErroAoCarregar(resultadoTransacoes.reason, "Não foi possível carregar as transações. Atualize a página.");

      if (resultadoCompras.status === "fulfilled") setComprasParceladas(resultadoCompras.value);
      else avisarErroAoCarregar(resultadoCompras.reason, "Não foi possível carregar o valor da fatura. Atualize a página.");

      if (resultadoCartoes.status === "fulfilled") setCartoes(resultadoCartoes.value);
      else avisarErroAoCarregar(resultadoCartoes.reason, "Não foi possível carregar os cartões. Atualize a página.");

      if (resultadoPagamentos.status === "fulfilled") setPagamentosFatura(resultadoPagamentos.value);
      else avisarErroAoCarregar(resultadoPagamentos.reason, "Não foi possível carregar os pagamentos das faturas. Atualize a página.");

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

  // Ao sair da tela, a exclusão no prazo vai na hora: voltando, a lista já vem sem ela.
  useEffect(() => () => void enviarExclusaoPendente(), []);

  const excluir = useCallback(
    (ids: number[]) => {
      const mostrar = () =>
        setEscondidas((atuais) => {
          const novas = new Set(atuais);
          ids.forEach((id) => novas.delete(id));
          return novas;
        });
      setEscondidas((atuais) => new Set([...atuais, ...ids]));
      excluirComDesfazer(ids, {
        aoDesfazer: mostrar,
        aoTerminar: async (excluiu) => {
          // Só volta a mostrar depois de a lista nova chegar sem elas.
          if (excluiu) await recarregar();
          mostrar();
        },
      });
    },
    [recarregar],
  );

  const transacoesVisiveis = useMemo(
    // O custo de cada venda depende de todas as compras do ativo, então é calculado depois de tirar as excluídas.
    () => comCustoDasVendas(escondidas.size === 0 ? transacoes : transacoes.filter((transacao) => !escondidas.has(transacao.id))),
    [transacoes, escondidas],
  );

  return {
    transacoes: transacoesVisiveis,
    comprasParceladas,
    cartoes,
    pagamentosFatura,
    versao,
    dadosCompletos,
    telaCompleta: ultimaCompleta !== null || dadosCompletos,
    atualizando: versao === 0 && copia !== null && !recentes,
    dadosDe: dadosCompletos === false ? ultimaCompleta : null,
    recarregar,
    atualizar,
    excluir,
  };
}
