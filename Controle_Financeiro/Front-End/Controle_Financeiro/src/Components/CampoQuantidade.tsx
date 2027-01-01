import type { ReactNode } from "react";

import type { TransacaoResponse } from "../Types/TransacaoResponse";
import { formatarValor } from "../Utils/formatarValor";
import { lerQuantidade } from "../Utils/lerQuantidade";
import { simularVenda, type ResultadoDaVenda } from "../Utils/precoMedio";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { Informacao } from "./Informacao";

interface Props {
  id: string;
  valor: string;
  onMudar: (valor: string) => void;
  className: string;
  /** Na venda, mostra o preço médio e o lucro calculados com as transações já lançadas. */
  venda?: {
    transacoes: readonly TransacaoResponse[];
    /** Transação em edição, que não conta contra ela mesma. */
    id?: number | null;
    descricao: string;
    data: string;
    valor: number | null;
  } | null;
  /** Erros do formulário, de `useErrosDosCampos`. */
  erros: { marcar: (id: string, descricao?: string) => object; mensagem: (id: string) => ReactNode };
}

const quantidadeEmTexto = (quantidade: number) => quantidade.toLocaleString("pt-BR", { maximumFractionDigits: 8 });

/** O resultado da venda ou o que falta para calcular. Nulo quando a pessoa só não informou a quantidade, que é opcional. */
function textoDoResultado(resultado: ResultadoDaVenda, valorDaVenda: number | null, oculto: boolean, ativo: string): string | null {
  if (!resultado.calculada) {
    const contaInteira = "Por isso, a venda conta inteira como receita.";
    if (resultado.motivo === "venda-sem-quantidade") return null;
    if (resultado.motivo === "faltam-quantidades") {
      const plural = resultado.semQuantidade === 1 ? "1 lançamento anterior" : `${resultado.semQuantidade} lançamentos anteriores`;
      return `Falta a quantidade em ${plural} de ${ativo}. ${contaInteira}`;
    }
    if (resultado.motivo === "sem-compras") return `Não há compra de ${ativo} com quantidade antes desta data. ${contaInteira}`;
    return resultado.posicao == null
      ? `Uma venda anterior de ${ativo} ficou sem cálculo. ${contaInteira}`
      : `Você tinha ${quantidadeEmTexto(resultado.posicao)} de ${ativo} nesta data, menos do que a venda. ${contaInteira}`;
  }
  const preco = formatarValor(resultado.precoMedio, { oculto });
  const partes = [`Preço médio de ${preco}, com ${quantidadeEmTexto(resultado.posicao)} na carteira.`];
  if (valorDaVenda != null) {
    const resultadoDaVenda = Math.round((valorDaVenda - resultado.custo) * 100) / 100;
    partes.push(`${resultadoDaVenda < 0 ? "Prejuízo" : "Lucro"} de ${formatarValor(Math.abs(resultadoDaVenda), { oculto })}.`);
  }
  return partes.join(" ");
}

/** Quantidade de um investimento ou de uma venda. Na venda, diz o preço médio e o lucro antes de salvar. */
export function CampoQuantidade({ id, valor, onMudar, className, venda, erros }: Props) {
  const { oculto } = useValoresVisiveis();
  const quantidade = lerQuantidade(valor);
  const ativo = venda?.descricao.trim() ?? "";
  const resultado =
    venda && ativo !== "" ? simularVenda(venda.transacoes, { id: venda.id, descricao: ativo, data: venda.data, valor: venda.valor ?? 0, quantidade }) : null;
  const texto = resultado && textoDoResultado(resultado, venda?.valor ?? null, oculto, ativo);
  const idDaDica = `${id}-dica`;
  const descricao = texto ? `${idDaDica} ${id}-resultado` : idDaDica;

  return (
    <div>
      <div className="mb-2 flex items-center gap-1 text-texto-suave">
        <label htmlFor={id} className="text-sm font-semibold">
          Quantidade <span className="font-normal">(opcional)</span>
        </label>
        <Informacao sobre="a quantidade" id={idDaDica}>
          {venda
            ? "Com a quantidade, o site calcula o lucro pelo preço médio. Sem ela, a venda conta inteira como receita."
            : "Com a quantidade das compras, o site calcula o preço médio e o lucro quando você vender."}
        </Informacao>
      </div>
      <input
        id={id}
        inputMode="decimal"
        autoComplete="off"
        className={className}
        value={valor}
        onChange={(e) => onMudar(e.target.value)}
        aria-describedby={descricao}
        {...erros.marcar(id, descricao)}
      />
      {erros.mensagem(id)}
      <p id={`${id}-resultado`} className={texto ? "mt-1.5 text-sm text-texto-suave" : ""} aria-live="polite">
        {texto}
      </p>
    </div>
  );
}
