import { useState } from "react";
import dayjs from "dayjs";
import "dayjs/locale/pt-br";
import type { TransacaoComCartao } from "../Utils/mesesLancamento";
import { formatarValor } from "../Utils/formatarValor";
import { valorSemCentavos } from "../Utils/resumo";

export function lerProventos(transacoes: TransacaoComCartao[], quantidade: number) {
  const hoje = dayjs().format("YYYY-MM-DD");
  const todos = transacoes
    .filter((t) => t.categoriaDescricao === "Rendimentos")
    .map((t) => ({ nome: t.descricao, valor: t.valor, data: String(t.data).slice(0, 10) }))
    .sort((a, b) => a.data.localeCompare(b.data));
  const soma = (l: typeof todos) => l.reduce((s, p) => s + p.valor, 0);
  const meses = Array.from({ length: quantidade * 2 + 1 }, (_, i) => {
    const chave = dayjs().startOf("month").add(i - quantidade, "month").format("YYYY-MM");
    const itens = todos.filter((p) => p.data.startsWith(chave));
    return { chave, itens, recebido: soma(itens.filter((p) => p.data <= hoje)), previsto: soma(itens.filter((p) => p.data > hoje)) };
  });
  const futuros = todos.filter((p) => p.data > hoje);
  return { meses, futuros, aReceber: soma(futuros), recebido: meses.reduce((s, m) => s + m.recebido, 0) };
}

export function ProventosPorMes({ dados, oculto, escuro = false, altura = 150 }: { dados: ReturnType<typeof lerProventos>; oculto: boolean; escuro?: boolean; altura?: number }) {
  const [apontado, setApontado] = useState<number | null>(null);
  const { meses, futuros } = dados;
  const topo = Math.max(1, ...meses.map((m) => m.recebido + m.previsto));
  const letra = escuro ? "text-white" : "text-texto";
  const suave = escuro ? "text-white" : "text-texto-suave";
  const cheia = escuro ? "bg-receita-clara" : "bg-barra-receita";
  const vazada = escuro ? "border-receita-clara bg-receita-clara/20" : "border-barra-receita bg-barra-receita/15";
  const atual = (meses.length - 1) / 2;
  const muitos = meses.length > 13;
  const lista = apontado === null ? futuros.slice(0, 3) : meses[apontado].itens;
  return (
    <div className="min-w-0">
      <ul className={`flex flex-wrap gap-x-5 gap-y-1 text-sm ${letra}`}>
        <li className="flex items-center gap-2"><span className={`size-3 rounded-sm ${cheia}`} />Recebido</li>
        <li className="flex items-center gap-2"><span className={`size-3.5 rounded-sm border-2 ${vazada}`} />A receber</li>
      </ul>
      <div className="mt-3 flex gap-1 sm:gap-2" onPointerLeave={() => setApontado(null)}>
        {meses.map((m, i) => {
          const total = m.recebido + m.previsto;
          return (
            <div key={m.chave} data-mes={m.chave} onPointerEnter={() => setApontado(i)} className={`min-w-0 flex-1 text-center transition-opacity ${apontado === null || apontado === i ? "" : "opacity-50"}`}>
              <div className="flex flex-col items-center justify-end" style={{ height: altura }}>
                {!muitos && !oculto && total > 0 && <span className={`text-xs font-semibold tabular-nums ${letra}`}>{valorSemCentavos(total).replace("R$", "").trim()}</span>}
                {m.previsto > 0 && <span className={`w-full max-w-9 rounded-t-md border-2 border-dashed ${vazada}`} style={{ height: Math.max(5, (m.previsto / topo) * (altura - 20)) }} />}
                {m.recebido > 0 && <span className={`w-full max-w-9 ${m.previsto ? "" : "rounded-t-md"} ${cheia}`} style={{ height: Math.max(5, (m.recebido / topo) * (altura - 20)) }} />}
                {total === 0 && <span className={`h-0.5 w-full max-w-9 rounded ${escuro ? "bg-white/30" : "bg-borda"}`} />}
              </div>
              <span className={`mt-1.5 block text-[11px] sm:text-xs ${i === atual ? `font-bold ${letra}` : suave}`}>
                {!muitos || i % 4 === 0 ? dayjs(`${m.chave}-01`).locale("pt-br").format("MMM") : "\u00a0"}
              </span>
              {!muitos && <span className={`block text-[10px] ${suave}`}>{m.chave.endsWith("-01") ? m.chave.slice(0, 4) : "\u00a0"}</span>}
            </div>
          );
        })}
      </div>
      <p className={`mt-2 text-sm ${suave}`}>{apontado === null ? "Próximos pagamentos" : dayjs(`${meses[apontado].chave}-01`).locale("pt-br").format("MMMM [de] YYYY")}</p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {lista.map((p, i) => (
          <li key={i} className={`rounded-full px-3 py-1 text-sm ${escuro ? "bg-white/10 text-white" : "bg-espuma text-texto"}`}>
            {dayjs(p.data).format("DD/MM")} {p.nome} <strong className="ml-1 tabular-nums">{formatarValor(p.valor, { oculto })}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}
