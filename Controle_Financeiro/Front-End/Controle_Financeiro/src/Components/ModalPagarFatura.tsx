import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";

import { registrarPagamentoFatura } from "../Services/PagamentoFaturaService";
import { formatarValor } from "../Utils/formatarValor";
import { lerValor, VALOR_INVALIDO } from "../Utils/lerValor";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { useDialogo } from "../Utils/useDialogo";
import { CLASSE_CAMPO_COM_ERRO, useErrosDosCampos } from "../Utils/useErrosDosCampos";
import { valorParaCampo } from "../Utils/valorEmReais";

import { CampoValor } from "./CampoValor";

interface ModalPagarFaturaProps {
  cartaoId: number;
  cartaoNome: string;
  /** Mês da fatura, "YYYY-MM". */
  mes: string;
  /** "dezembro de 2026". */
  mesPorExtenso: string;
  /** O que falta pagar, que já vem no campo. */
  falta: number;
  /** "YYYY-MM-DD". */
  hoje: string;
  onFechar: () => void;
  /** Termina com a tela já atualizada. */
  onRegistrou: () => Promise<void>;
}

const CLASSE_CAMPO = `w-full rounded-xl border border-borda bg-superficie px-3.5 py-3 text-sm text-texto shadow-sm outline-none transition placeholder:text-texto-suave focus:border-tinta focus:ring-4 focus:ring-tinta/15 ${CLASSE_CAMPO_COM_ERRO}`;

/** "Paguei a fatura": já vem com o que falta e a data de hoje. Pode ser uma parte, e antes do vencimento. Não vira despesa. */
export function ModalPagarFatura({ cartaoId, cartaoNome, mes, mesPorExtenso, falta, hoje, onFechar, onRegistrou }: ModalPagarFaturaProps) {
  const [iniciais] = useState(() => ({ valor: valorParaCampo(falta), data: hoje }));
  const [valor, setValor] = useState(iniciais.valor);
  const [data, setData] = useState(iniciais.data);
  const [salvando, setSalvando] = useState(false);
  const erros = useErrosDosCampos();
  const campoValor = useRef<HTMLInputElement>(null);
  const alterado = valor !== iniciais.valor || data !== iniciais.data;
  const { dialogo, fechar, confirmacao } = useDialogo({ onFechar, ocupado: salvando, alterado, focoInicial: campoValor });

  async function salvar() {
    const numero = lerValor(valor);
    const temErro = erros.conferir([
      [
        "pagamento-valor",
        valor.trim() === ""
          ? "Escreva quanto você pagou."
          : numero === null
            ? /^[\d.,\s]*$/.test(valor) && !/[1-9]/.test(valor)
              ? "O valor pago deve ser maior que zero."
              : VALOR_INVALIDO
            : numero > falta + 0.004 && `O valor passa do que falta pagar, ${formatarValor(falta)}.`,
      ],
      ["pagamento-data", data === "" ? "Escolha o dia em que você pagou." : data > hoje && "A data não pode ser depois de hoje."],
    ]);
    if (temErro || numero === null) return;

    try {
      setSalvando(true);
      await registrarPagamentoFatura({ cartaoId, mes, valor: numero, data });
      await onRegistrou();
      toast.success(numero >= falta - 0.004 ? "Fatura paga. O limite foi liberado." : "Pagamento registrado. O limite foi liberado.");
      onFechar();
    } catch (error) {
      console.error(error);
      toast.error(mensagemErroApi(error, "Não foi possível registrar o pagamento. Tente de novo."));
      setSalvando(false);
    }
  }

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-pagar-fatura"
      aria-describedby="texto-pagar-fatura"
      className="fixed inset-0 z-1010 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <form
        noValidate
        onChange={erros.aoMudar}
        onSubmit={(evento) => {
          evento.preventDefault();
          if (!salvando) void salvar();
        }}
        className="w-full max-w-md rounded-2xl bg-superficie p-6 text-sm text-texto shadow-xl"
      >
        <h2 id="titulo-pagar-fatura" className="titulo-degrade text-xl font-bold tracking-tight wrap-anywhere">
          Paguei a fatura {cartaoNome}
        </h2>
        <p id="texto-pagar-fatura" className="mt-2 text-texto-suave">
          Fatura de {mesPorExtenso}. Faltam {formatarValor(falta)}. Pode ser uma parte, e antes do vencimento. O pagamento não vira despesa,
          porque as compras já contam nos gastos do mês.
        </p>

        <label htmlFor="pagamento-valor" className="mb-1.5 mt-4 block font-semibold text-texto-suave">
          Valor pago
        </label>
        <CampoValor
          ref={campoValor}
          id="pagamento-valor"
          valor={valor}
          onMudar={(novo) => {
            setValor(novo);
            erros.limpar("pagamento-valor");
          }}
          className={CLASSE_CAMPO}
          {...erros.marcar("pagamento-valor")}
        />
        {erros.mensagem("pagamento-valor")}

        <label htmlFor="pagamento-data" className="mb-1.5 mt-4 block font-semibold text-texto-suave">
          Dia em que pagou
        </label>
        <input
          id="pagamento-data"
          type="date"
          value={data}
          max={hoje}
          onChange={(evento) => setData(evento.target.value)}
          className={CLASSE_CAMPO}
          {...erros.marcar("pagamento-data")}
        />
        {erros.mensagem("pagamento-data")}

        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={fechar} disabled={salvando} className="botao-contorno alvo-toque rounded-lg border border-borda px-4 py-2 font-semibold transition hover:bg-espuma disabled:opacity-50">
            Cancelar
          </button>
          <button type="submit" disabled={salvando} className="botao-cheio alvo-toque rounded-lg bg-tinta px-4 py-2 font-semibold text-white transition hover:bg-tinta-escura disabled:opacity-50">
            {salvando ? "Salvando..." : "Registrar pagamento"}
          </button>
        </div>
      </form>
      {confirmacao}
    </div>,
    document.body,
  );
}
