import { useMemo, useState } from "react";
import { createPortal } from "react-dom";
import toast from "react-hot-toast";

import { consultarCategoria } from "../Services/CategoriaService";
import { baixarArquivo } from "../Utils/baixarArquivo";
import { mensagemErroApi } from "../Utils/mensagemErroApi";
import { montarRelatorio, nomeDoPeriodo, periodosDoRelatorio, type DadosDoResumo, type Relatorio } from "../Utils/relatorio";
import { useDialogo } from "../Utils/useDialogo";
import { useValoresVisiveis } from "../Utils/valoresVisiveis";
import { BotoesDaJanela } from "./BotoesDaJanela";
import { FalhaAoCarregar } from "./FalhaAoCarregar";
import { Informacao } from "./Informacao";

const CLASSE_ROTULO = "mb-1.5 block text-sm font-semibold text-texto-suave";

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

  return createPortal(
    <div
      ref={dialogo}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Baixar Excel ou PDF"
      className="fixed inset-0 z-1000 flex items-center justify-center overflow-y-auto bg-abismo/55 p-3 outline-none backdrop-blur-sm sm:p-5"
    >
      <div className="relative max-h-[92vh] w-full max-w-md overflow-y-auto rounded-2xl border border-superficie/60 bg-superficie p-5 shadow-2xl sm:p-7">
        <button
          type="button"
          aria-label="Fechar"
          onClick={onFechar}
          disabled={gerando}
          className="alvo-toque absolute right-3 top-3 z-10 flex h-8 w-8 items-center justify-center rounded-md text-texto-suave transition hover:bg-espuma hover:text-texto disabled:cursor-not-allowed disabled:opacity-40"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true" className="h-4 w-4">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>

        <div className="flex items-center gap-1 pr-10 text-texto-suave">
          <h2 className="text-texto text-2xl font-bold tracking-tight">Exportar</h2>
          {pronto && <Informacao sobre="o arquivo">O arquivo traz as receitas, as despesas e os investimentos do período escolhido.</Informacao>}
        </div>

        {!dadosCompletos ? (
          <FalhaAoCarregar className="mt-3" mensagem="Não foi possível carregar todas as transações, e o arquivo sairia incompleto." onTentar={onTentarDeNovo} />
        ) : !pronto ? (
          <p className="mt-3 text-sm text-texto-suave">Ainda não há transações para baixar.</p>
        ) : (
          <>
            <div className="mt-5 space-y-4">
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
                  className="w-full rounded-xl border border-borda bg-superficie px-3.5 py-3 text-sm text-texto shadow-sm outline-none transition focus:border-tinta focus:ring-4 focus:ring-tinta/15"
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
      </div>
    </div>,
    document.body,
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
            className={`flex-1 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
              valor === opcao.valor ? "bg-marcado text-white" : "text-texto-suave hover:text-texto"
            }`}
          >
            {opcao.nome}
          </button>
        ))}
      </div>
    </div>
  );
}
