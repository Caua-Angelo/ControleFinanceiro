import dayjs from "dayjs";

import type { CartaoResponse } from "../Services/CartaoService";
import { proximoDiaUtil } from "./diasUteis";
import { faturasDoMes, vencimentoNoMes, type CompraDaFatura } from "./fatura";

/**
 * Mês ("YYYY-MM") em que o Resumo abre para quem escolheu ver a próxima fatura: o atual até o último dia de pagar
 * uma fatura dele, e depois o seguinte, se já houver algum lançamento lá.
 */
export function mesDeAbertura(compras: CompraDaFatura[], cartoes: CartaoResponse[], mesesComLancamentos: Set<string>, hoje: string): string {
  const mesAtual = hoje.slice(0, 7);
  const proximo = dayjs(`${mesAtual}-01`).add(1, "month").format("YYYY-MM");
  if (cartoes.length === 0 || !mesesComLancamentos.has(proximo)) return mesAtual;

  // Cartão sem fatura no mês não segura a troca. Se nenhum tiver, vale o vencimento de todos.
  const faturas = faturasDoMes(compras, cartoes, mesAtual);
  const pagamentos =
    faturas.length > 0
      ? faturas.map((fatura) => fatura.pagamento)
      : cartoes.map((cartao) => proximoDiaUtil(vencimentoNoMes(cartao.diaVencimento, mesAtual)));

  return pagamentos.every((pagamento) => pagamento < hoje) ? proximo : mesAtual;
}
