import { useMemo, useState } from "react";
import toast from "react-hot-toast";

import { consultarCategoria } from "../Services/CategoriaService";
import { baixarArquivo } from "../Utils/baixarArquivo";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { montarRelatorio, nomeDoPeriodo, periodosDoRelatorio, type DadosDoResumo, type Relatorio } from "../Utils/relatorio";
import { useDialogo } from "../Utils/useDialogo";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { BotoesDaJanela } from "./BotoesDaJanela";
import { FalhaAoCarregar } from "./FalhaAoCarregar";
import { CLASSE_CAMPO, CLASSE_ROTULO, opcaoCurta } from "./pecas";
import { Janela } from "./Janela";
import { ListaVazia } from "./ListaVazia";

type Formato = "excel" | "pdf";

interface ModalExportarProps extends DadosDoResumo {
  /** Mês que está na tela ("YYYY-MM") ou "todos". */
  mesDaTela: string;
  /** Falso quando alguma consulta falhou: o arquivo sairia com totais errados. */
  dadosCompletos: boolean;
  onTentarDeNovo: () => void | Promise<void>;
  onFechar: () => void;
}

/** Escolhe mês ou ano e baixa os lançamentos em Excel ou PDF. O arquivo é montado no navegador. */
export function ModalExportar({ transacoes, compras, cartoes, mesDaTela, dadosCompletos, onTentarDeNovo, onFechar }: ModalExportarProps) {
  const { oculto } = useValoresVisiveis();
  const dados = useMemo(() => ({ transacoes, compras, cartoes }), [transacoes, compras, cartoes]);
  const { meses, anos } = useMemo(() => periodosDoRelatorio(dados), [dados]);

  const [por, setPor] = useState<"mes" | "ano">("mes");
  // Sem lançamento no mês da tela, começa no mais próximo antes dele.
  const [mesEscolhido, setMes] = useState<string | null>(null);
  const mes = mesEscolhido ?? meses.find((opcao) => opcao <= mesDaTela) ?? meses[0] ?? "";
  const [anoEscolhido, setAno] = useState<string | null>(null);
  const ano = anoEscolhido ?? mes.slice(0, 4);
  const [formato, setFormato] = useState<Formato>("excel");
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const { dialogo } = useDialogo({ onFechar, ocupado: gerando });

  async function baixar() {
    try {
      setGerando(true);
      setErro(null);
      const relatorio = montarRelatorio(dados, await consultarCategoria(), por === "mes" ? mes : ano);
      baixarArquivo(await gerar(relatorio, formato), `${relatorio.arquivo}.${formato === "excel" ? "xlsx" : "pdf"}`);
      toast.success("Arquivo gerado.");
      onFechar();
    } catch (error) {
      console.error(error);
      setErro(mensagemErroApi(error, "Não foi possível gerar o arquivo. Tente de novo."));
      setGerando(false);
    }
  }

  const pronto = dadosCompletos && meses.length > 0;

  return (
    <Janela
      dialogo={dialogo}
      titulo="Baixar Excel ou PDF"
      sobre="o arquivo"
      informacao={pronto && "O arquivo traz as receitas, as despesas e os investimentos do período escolhido."}
      onFechar={onFechar}
      ocupado={gerando}
    >
        {!dadosCompletos ? (
          <FalhaAoCarregar mensagem="Não foi possível carregar todas as transações, e o arquivo sairia incompleto." onTentar={onTentarDeNovo} />
        ) : !pronto ? (
          <ListaVazia titulo="Nenhuma transação para baixar" />
        ) : (
          <>
            <div className="space-y-4">
              <Opcoes
                rotulo="Período"
                valor={por}
                onEscolher={setPor}
                opcoes={[
                  { valor: "mes", nome: "Mês" },
                  { valor: "ano", nome: "Ano" },
                ]}
              />
              <div>
                <label htmlFor="exportar-periodo" className={CLASSE_ROTULO}>
                  {por === "mes" ? "Qual mês" : "Qual ano"}
                </label>
                <select
                  id="exportar-periodo"
                  value={por === "mes" ? mes : ano}
                  onChange={(e) => (por === "mes" ? setMes : setAno)(e.target.value)}
                  className={CLASSE_CAMPO}
                >
                  {(por === "mes" ? meses : anos).map((opcao) => (
                    <option key={opcao} value={opcao}>
                      {nomeDoPeriodo(opcao)}
                    </option>
                  ))}
                </select>
              </div>
              <Opcoes
                rotulo="Formato"
                valor={formato}
                onEscolher={setFormato}
                opcoes={[
                  { valor: "excel", nome: "Excel" },
                  { valor: "pdf", nome: "PDF" },
                ]}
              />
            </div>
            {oculto && (
              <p className="mt-4 rounded-xl bg-aviso-fundo px-3.5 py-2.5 text-sm text-aviso">
                Os valores estão escondidos na tela, mas aparecem no arquivo.
              </p>
            )}
            <BotoesDaJanela onCancelar={onFechar} ocupado={gerando} rotuloOcupado="Gerando..." rotulo="Baixar" onPrincipal={() => void baixar()} erro={erro} />
          </>
        )}
    </Janela>
  );
}

/** Os pacotes de Excel e PDF são grandes. Só são carregados quando alguém baixa um arquivo. */
async function gerar(relatorio: Relatorio, formato: Formato) {
  if (formato === "excel") return (await import("../Utils/exportarExcel")).gerarExcel(relatorio);
  return (await import("../Utils/exportarPdf")).gerarPdf(relatorio);
}

interface OpcoesProps<T extends string> {
  rotulo: string;
  valor: T;
  opcoes: Array<{ valor: T; nome: string }>;
  onEscolher: (valor: T) => void;
}

function Opcoes<T extends string>({ rotulo, valor, opcoes, onEscolher }: OpcoesProps<T>) {
  return (
    <div role="group" aria-label={rotulo}>
      <span className={CLASSE_ROTULO}>{rotulo}</span>
      <div className="flex rounded-xl bg-espuma p-1">
        {opcoes.map((opcao) => (
          <button
            key={opcao.valor}
            type="button"
            aria-pressed={valor === opcao.valor}
            onClick={() => onEscolher(opcao.valor)}
            className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${opcaoCurta(valor === opcao.valor)}`}
          >
            {opcao.nome}
          </button>
        ))}
      </div>
    </div>
  );
}
