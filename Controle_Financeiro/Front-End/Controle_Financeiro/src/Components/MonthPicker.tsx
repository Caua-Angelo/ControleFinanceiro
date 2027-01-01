import { useEffect, useId, useRef, useState } from "react";

import dayjs from "dayjs";

import "dayjs/locale/pt-br";

export const TODOS_OS_MESES = "todos";

export const MENSAGEM_MES_SEM_LANCAMENTO = "Nenhuma transação neste mês ainda";

interface MonthPickerProps {
  /** Mês escolhido ("YYYY-MM") ou "todos". */
  value: string;
  onChange: (valor: string) => void;
  /** Indica se o mês ("YYYY-MM") pode ser escolhido. */
  isMesDisponivel: (chave: string) => boolean;
  /** Indica se a seta de próximo ano fica habilitada, estando no ano informado. */
  permiteAnoSeguinte: (ano: number) => boolean;
  id?: string;
  className?: string;
  /** Mostra a opção "Todos os meses" no painel (padrão: sim). */
  permiteTodos?: boolean;
  /** Id do elemento que dá nome ao seletor. */
  ariaLabelledby?: string;
  /** Por que o mês ("YYYY-MM") não pode ser escolhido. Sem resposta, vale "Nenhum lançamento neste mês ainda". */
  dicaDoMes?: (chave: string) => string | undefined;
  /** Abre o painel centralizado no botão, em vez de alinhado à direita. */
  centralizado?: boolean;
}

function capitalizar(texto: string) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function rotuloMes(valor: string) {
  if (valor === TODOS_OS_MESES) return "Todos os meses";

  return capitalizar(dayjs(`${valor}-01`).locale("pt-br").format("MMMM [de] YYYY"));
}

function anoDoValor(valor: string) {
  return valor === TODOS_OS_MESES ? dayjs().year() : Number(valor.slice(0, 4));
}

export function MonthPicker({
  value,
  onChange,
  isMesDisponivel,
  permiteAnoSeguinte,
  id,
  className,
  permiteTodos = true,
  ariaLabelledby,
  dicaDoMes,
  centralizado = false,
}: MonthPickerProps) {
  const [aberto, setAberto] = useState(false);

  const [anoExibido, setAnoExibido] = useState(() => anoDoValor(value));

  const containerRef = useRef<HTMLDivElement>(null);

  const painelId = useId();

  // Mês indisponível sob o mouse ou com foco do teclado, para mostrar a dica.
  const [dicaMes, setDicaMes] = useState<string | null>(null);

  useEffect(() => {
    if (!aberto) return;

    function aoClicarFora(evento: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(evento.target as Node)) setAberto(false);
    }

    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") setAberto(false);
    }

    document.addEventListener("mousedown", aoClicarFora);
    document.addEventListener("keydown", aoTeclar);

    return () => {
      document.removeEventListener("mousedown", aoClicarFora);
      document.removeEventListener("keydown", aoTeclar);
    };
  }, [aberto]);

  function alternarPainel() {
    if (!aberto) setAnoExibido(anoDoValor(value));

    setAberto((atual) => !atual);
  }

  function escolher(valor: string) {
    onChange(valor);

    setAberto(false);
  }

  const dicaDe = (chave: string) => dicaDoMes?.(chave) ?? MENSAGEM_MES_SEM_LANCAMENTO;

  const proximoAnoHabilitado = permiteAnoSeguinte(anoExibido);

  // Setas ‹ › para trocar rapidamente o mês; com "Todos os meses" ficam desabilitadas.
  const ehMes = value !== TODOS_OS_MESES;
  const mesAnterior = ehMes ? dayjs(`${value}-01`).subtract(1, "month").format("YYYY-MM") : null;
  const proximoMes = ehMes ? dayjs(`${value}-01`).add(1, "month").format("YYYY-MM") : null;
  // No Período o passado sempre pode; no "Até" do gráfico expandido não pode ficar antes do "De".
  const anteriorHabilitado = mesAnterior !== null && isMesDisponivel(mesAnterior);
  const proximoHabilitado = proximoMes !== null && isMesDisponivel(proximoMes);
  const dicaProximo = proximoMes !== null && !proximoHabilitado ? dicaDe(proximoMes) : undefined;
  const classeSeta =
    "botao-contorno alvo-toque flex h-9 w-8 shrink-0 items-center justify-center rounded-lg border border-borda bg-superficie text-base font-bold text-texto transition hover:bg-espuma focus:outline-none focus-visible:ring-4 focus-visible:ring-tinta disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-superficie";

  return (
    <div data-testid="seletor-com-setas" className="flex items-center gap-1.5">
      <button
        type="button"
        aria-label="Mês anterior"
        onClick={() => mesAnterior && onChange(mesAnterior)}
        disabled={!anteriorHabilitado}
        className={classeSeta}
      >
        <span aria-hidden="true">‹</span>
      </button>

      <div ref={containerRef} className="relative">
        <button
          id={id}
          type="button"
          onClick={alternarPainel}
          aria-haspopup="dialog"
          aria-expanded={aberto}
          aria-controls={aberto ? painelId : undefined}
          aria-labelledby={ariaLabelledby ? `${ariaLabelledby} ${id ?? ""}`.trim() : undefined}
          className={
            className ??
            "botao-contorno flex min-w-40 items-center justify-between gap-2 rounded-lg border border-borda bg-espuma px-3 py-2 text-left text-sm font-medium text-texto outline-none transition focus:border-tinta focus-visible:ring-4 focus-visible:ring-tinta"
          }
        >
          <span>{rotuloMes(value)}</span>
          <span aria-hidden="true" className="text-xs text-texto-suave">
            ▾
          </span>
        </button>

        {aberto && (
          <div
            id={painelId}
            role="dialog"
            aria-label="Escolher mês e ano"
            className={`absolute z-20 mt-1 w-64 rounded-xl border border-borda bg-superficie p-3 shadow-lg ${centralizado ? "left-1/2 -translate-x-1/2" : "right-0"}`}
          >
            <div className="mb-2 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setAnoExibido((ano) => ano - 1)}
                aria-label="Ano anterior"
                className="rounded-md px-2 py-1 text-sm font-bold text-texto transition hover:bg-espuma"
              >
                ‹
              </button>
              <span className="text-sm font-bold text-texto" aria-live="polite">
                {anoExibido}
              </span>
              <button
                type="button"
                onClick={() => setAnoExibido((ano) => ano + 1)}
                disabled={!proximoAnoHabilitado}
                aria-disabled={!proximoAnoHabilitado}
                aria-label="Próximo ano"
                className="rounded-md px-2 py-1 text-sm font-bold text-texto transition hover:bg-espuma disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
              >
                ›
              </button>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {Array.from({ length: 12 }, (_, indice) => {
                const data = dayjs(new Date(anoExibido, indice, 1)).locale("pt-br");

                const chave = data.format("YYYY-MM");

                const disponivel = isMesDisponivel(chave);

                const selecionado = chave === value;

                const dicaId = `${painelId}-dica-${chave}`;

                const mostrarDica = !disponivel && dicaMes === chave;

                // Botão desabilitado não dispara eventos de mouse de forma confiável, então o
                // hover e o foco por teclado da dica ficam no invólucro do mês.
                return (
                  <span
                    key={chave}
                    className="relative flex"
                    tabIndex={disponivel ? undefined : 0}
                    aria-describedby={disponivel ? undefined : dicaId}
                    onMouseEnter={disponivel ? undefined : () => setDicaMes(chave)}
                    onMouseLeave={disponivel ? undefined : () => setDicaMes(null)}
                    onFocus={disponivel ? undefined : () => setDicaMes(chave)}
                    onBlur={disponivel ? undefined : () => setDicaMes(null)}
                  >
                    <button
                      type="button"
                      onClick={() => escolher(chave)}
                      disabled={!disponivel}
                      aria-disabled={!disponivel}
                      aria-pressed={selecionado}
                      aria-label={data.format("MMMM [de] YYYY")}
                      aria-describedby={disponivel ? undefined : dicaId}
                      className={`w-full rounded-md px-1 py-1.5 text-xs font-semibold capitalize transition disabled:cursor-not-allowed disabled:opacity-30 ${
                        selecionado ? "bg-tinta text-white" : "text-texto hover:bg-espuma disabled:hover:bg-transparent"
                      }`}
                    >
                      {data.format("MMM").replace(".", "")}
                    </button>

                    {mostrarDica && (
                      <span
                        id={dicaId}
                        role="tooltip"
                        className="pointer-events-none absolute bottom-full left-1/2 z-30 mb-1 -translate-x-1/2 whitespace-nowrap rounded-md bg-marcado px-2 py-1 text-[10px] font-medium text-white shadow-sm"
                      >
                        {dicaDe(chave)}
                      </span>
                    )}
                  </span>
                );
              })}
            </div>

            {permiteTodos && (
              <button
                type="button"
                onClick={() => escolher(TODOS_OS_MESES)}
                aria-pressed={value === TODOS_OS_MESES}
                className={`mt-2 w-full rounded-md px-2 py-1.5 text-xs font-bold transition ${
                  value === TODOS_OS_MESES ? "bg-tinta text-white" : "text-texto hover:bg-espuma"
                }`}
              >
                Todos os meses
              </button>
            )}
          </div>
        )}
      </div>

      {/* Botão desabilitado não mostra o title no hover; a dica fica no invólucro. */}
      <span title={dicaProximo} className="flex">
        <button
          type="button"
          aria-label="Próximo mês"
          aria-describedby={dicaProximo && `${painelId}-dica-proximo`}
          onClick={() => proximoMes && proximoHabilitado && onChange(proximoMes)}
          disabled={!proximoHabilitado}
          className={classeSeta}
        >
          <span aria-hidden="true">›</span>
        </button>
        {dicaProximo && (
          <span id={`${painelId}-dica-proximo`} hidden>
            {dicaProximo}
          </span>
        )}
      </span>
    </div>
  );
}
