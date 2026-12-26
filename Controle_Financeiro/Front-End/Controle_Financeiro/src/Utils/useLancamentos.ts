import { useCallback, useEffect, useRef, useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";

import { consultarCartoes, type CartaoResponse } from "../Services/CartaoService";
import { listarComprasParceladas } from "../Services/CompraParceladaService";
import { listarTransacoes } from "../Services/TransacaoService";
import type { CompraParceladaResponse } from "../Types/CompraParceladaResponse";
import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { mensagemErroCarregar } from "./mensagemErroApi";

export interface Lancamentos {
  transacoes: TransacaoResponse[];
  comprasParceladas: CompraParceladaResponse[];
  cartoes: CartaoResponse[];
  /** 0 até a primeira resposta; muda a cada busca que chega. Listar as transações lança as recorrentes vencidas, então quem mostra as recorrentes espera por ela. */
  versao: number;
  /** Falso se alguma consulta falhou: a tela mostra o que chegou, mas um arquivo sairia incompleto. Nulo até a primeira resposta. */
  dadosCompletos: boolean | null;
  /** Busca tudo de novo, depois de uma mudança. A promessa termina com a tela já atualizada e nunca falha: o erro vira aviso. */
  recarregar: () => Promise<void>;
  /** Busca de novo sem esconder o que está na tela. Se já houver uma busca em andamento, não faz outra. */
  atualizar: () => void;
}

/** Com a mensagem como id, as consultas recusadas juntas pelo limite de uso mostram um aviso só. */
function avisarErroAoCarregar(error: unknown, mensagemPadrao: string) {
  console.error(error);
  // No 401 a pessoa já está indo para o login.
  if (axios.isAxiosError(error) && error.response?.status === 401) return;
  const mensagem = mensagemErroCarregar(error, mensagemPadrao);
  toast.error(mensagem, { id: mensagem });
}

/** Transações, compras parceladas e cartões da conta. A página toda usa esta cópia, para a lista e os totais nunca discordarem. */
export function useLancamentos(): Lancamentos {
  const [transacoes, setTransacoes] = useState<TransacaoResponse[]>([]);
  const [comprasParceladas, setComprasParceladas] = useState<CompraParceladaResponse[]>([]);
  const [cartoes, setCartoes] = useState<CartaoResponse[]>([]);
  const [versao, setVersao] = useState(0);
  const [dadosCompletos, setDadosCompletos] = useState<boolean | null>(null);

  const ultimaBusca = useRef(0);
  // Nulo quando não há busca em andamento.
  const buscaEmAndamento = useRef<Promise<void> | null>(null);

  const recarregar = useCallback((): Promise<void> => {
    const numero = ++ultimaBusca.current;

    async function buscar() {
      const [resultadoTransacoes, resultadoCompras, resultadoCartoes] = await Promise.allSettled([
        listarTransacoes(),
        listarComprasParceladas(),
        consultarCartoes(),
      ]);
      // Uma busca mais nova já começou: esta poderia trazer de volta algo que acabou de ser excluído. Quem espera por ela passa a esperar pela nova.
      if (numero !== ultimaBusca.current) {
        await buscaEmAndamento.current;
        return;
      }
      buscaEmAndamento.current = null;

      // O que falhou continua como estava na tela.
      if (resultadoTransacoes.status === "fulfilled") setTransacoes(resultadoTransacoes.value);
      else avisarErroAoCarregar(resultadoTransacoes.reason, "Erro ao carregar transações");

      if (resultadoCompras.status === "fulfilled") setComprasParceladas(resultadoCompras.value);
      else avisarErroAoCarregar(resultadoCompras.reason, "Erro ao carregar o valor da fatura");

      if (resultadoCartoes.status === "fulfilled") setCartoes(resultadoCartoes.value);
      else avisarErroAoCarregar(resultadoCartoes.reason, "Erro ao carregar os cartões");

      setDadosCompletos([resultadoTransacoes, resultadoCompras, resultadoCartoes].every((resultado) => resultado.status === "fulfilled"));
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

  return { transacoes, comprasParceladas, cartoes, versao, dadosCompletos, recarregar, atualizar };
}
