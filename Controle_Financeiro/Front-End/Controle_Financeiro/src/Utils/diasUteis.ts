import dayjs from "dayjs";
import "dayjs/locale/pt-br";

const FORMATO = "YYYY-MM-DD";

/** Feriados bancários de data fixa ("MM-DD"); `desde` é o primeiro ano em que valeu no país todo. */
const FERIADOS_FIXOS: Array<{ dia: string; nome: string; desde?: number }> = [
  { dia: "01-01", nome: "Ano Novo" },
  { dia: "04-21", nome: "Tiradentes" },
  { dia: "05-01", nome: "Dia do Trabalho" },
  { dia: "09-07", nome: "Independência" },
  { dia: "10-12", nome: "N. Sra. Aparecida" },
  { dia: "11-02", nome: "Finados" },
  { dia: "11-15", nome: "Proclamação da República" },
  { dia: "11-20", nome: "Consciência Negra", desde: 2024 },
  { dia: "12-25", nome: "Natal" },
];

/** Feriados bancários que mudam de data, em dias a partir do domingo de Páscoa. */
const FERIADOS_MOVEIS = [
  { dias: -48, nome: "Carnaval" },
  { dias: -47, nome: "Carnaval" },
  { dias: -2, nome: "Sexta-feira Santa" },
  { dias: 60, nome: "Corpus Christi" },
];

const feriadosPorAno = new Map<number, Map<string, string>>();

/** Domingo de Páscoa pelo algoritmo de Meeus, que vale para qualquer ano do calendário atual. */
function pascoa(ano: number): dayjs.Dayjs {
  const a = ano % 19;
  const b = Math.floor(ano / 100);
  const c = ano % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const mes = Math.floor((h + l - 7 * m + 114) / 31);
  const dia = ((h + l - 7 * m + 114) % 31) + 1;
  return dayjs(`${ano}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`);
}

/** Feriados bancários nacionais do ano: data "YYYY-MM-DD" e nome. Feriados estaduais e municipais não entram. */
export function feriadosDoAno(ano: number): Map<string, string> {
  const guardados = feriadosPorAno.get(ano);
  if (guardados) return guardados;

  const domingo = pascoa(ano);
  const feriados = new Map<string, string>();
  FERIADOS_MOVEIS.forEach(({ dias, nome }) => feriados.set(domingo.add(dias, "day").format(FORMATO), nome));
  FERIADOS_FIXOS.forEach(({ dia, nome, desde }) => {
    if (desde === undefined || ano >= desde) feriados.set(`${ano}-${dia}`, nome);
  });

  feriadosPorAno.set(ano, feriados);
  return feriados;
}

/** Nome do feriado da data "YYYY-MM-DD", ou null. */
export function nomeDoFeriado(data: string): string | null {
  return feriadosDoAno(Number(data.slice(0, 4))).get(data) ?? null;
}

export function ehFimDeSemana(data: string): boolean {
  return [0, 6].includes(dayjs(data).day());
}

/** A própria data, se for dia útil, ou o próximo dia útil. */
export function proximoDiaUtil(data: string): string {
  let dia = data;
  while (ehFimDeSemana(dia) || nomeDoFeriado(dia)) dia = dayjs(dia).add(1, "day").format(FORMATO);
  return dia;
}

/**
 * Por que o pagamento mudou de dia, ou null se o vencimento já é dia útil.
 * Ex.: "Vence no dia 10, um sábado, e o dia 12 é feriado. Por isso dá para pagar no próximo dia útil."
 */
export function motivoDoAdiamento(vencimento: string): string | null {
  const pagamento = proximoDiaUtil(vencimento);
  if (pagamento === vencimento) return null;

  const mudaDeMes = pagamento.slice(0, 7) !== vencimento.slice(0, 7);
  const nomear = (data: string) => (mudaDeMes ? dayjs(data).format("DD/MM") : String(Number(data.slice(8))));

  const feriado = nomeDoFeriado(vencimento);
  const inicio = `Vence no dia ${nomear(vencimento)}, ${feriado ? `feriado (${feriado})` : `um ${dayjs(vencimento).locale("pt-br").format("dddd")}`}`;
  const fim = ". Por isso dá para pagar no próximo dia útil.";

  // Feriados em dia de semana que empurraram a data ainda mais.
  const outros: string[] = [];
  for (let dia = dayjs(vencimento).add(1, "day"); dia.format(FORMATO) < pagamento; dia = dia.add(1, "day")) {
    const data = dia.format(FORMATO);
    if (!ehFimDeSemana(data) && nomeDoFeriado(data)) outros.push(nomear(data));
  }
  if (outros.length === 0) return inicio + fim;
  return `${inicio}, ${outros.length === 1 ? `e o dia ${outros[0]} é feriado` : `e os dias ${outros.join(" e ")} são feriados`}${fim}`;
}

/** "ter, 13/10" */
export function dataComDiaDaSemana(data: string): string {
  return dayjs(data).locale("pt-br").format("ddd, DD/MM");
}
