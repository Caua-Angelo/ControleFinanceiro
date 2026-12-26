import { describe, expect, it } from "vitest";
import { contraste } from "./contraste";
import { cores, coresEscuras, letrasEscuras, type Cores, type NomeCor } from "./cores";

/** Uma cor transparente por cima de outra, como em `bg-receita/12`. */
const mistura = (cor: string, fundo: string, opacidade: number) =>
  "#" +
  [1, 3, 5]
    .map((i) => Math.round(parseInt(cor.slice(i, i + 2), 16) * opacidade + parseInt(fundo.slice(i, i + 2), 16) * (1 - opacidade)).toString(16).padStart(2, "0"))
    .join("");

describe("contraste", () => {
  it("calcula os extremos da escala WCAG", () => {
    expect(contraste("#FFFFFF", "#000000")).toBeCloseTo(21, 5);
    expect(contraste("#123456", "#123456")).toBeCloseTo(1, 5);
  });

  const pares: [NomeCor, NomeCor][] = [
    ["branco", "abismo"],
    ["branco", "oceano"],
    ["branco", "tinta"],
    ["branco", "tinta-escura"],
    ["branco", "despesa"],
    ["tinta-clara", "abismo"],
    ["tinta-clara", "oceano"],
    ["receita-clara", "abismo"],
    ["despesa-clara", "abismo"],
    ["abismo", "espuma"],
    ["texto-suave", "branco"],
    ["texto-suave", "espuma"],
    ["receita", "branco"],
    ["despesa", "branco"],
    ["investimento", "branco"],
    ["investimento", "espuma"],
  ];

  it.each(pares)("%s sobre %s tem pelo menos 4,5:1 (WCAG AA)", (texto, fundo) => {
    expect(contraste(cores[texto], cores[fundo])).toBeGreaterThanOrEqual(4.5);
  });

  // Cor misturada com branco, como o Tailwind faz com `bg-receita/6` sobre um card branco.
  function tingido(cor: NomeCor, opacidade: number) {
    const hex = cores[cor];
    const canal = (i: number) => Math.round(parseInt(hex.slice(i, i + 2), 16) * opacidade + 255 * (1 - opacidade));
    return "#" + [1, 3, 5].map((i) => canal(i).toString(16).padStart(2, "0")).join("");
  }

  // Indicadores do Resumo: fundo levemente tingido da própria cor (6%), valor na cor forte e rótulo em texto-suave.
  const indicadores: NomeCor[] = ["receita", "despesa", "investimento"];

  it.each(indicadores)("valor e rótulo do indicador de %s têm pelo menos 4,5:1 sobre o fundo tingido", (cor) => {
    expect(contraste(cores[cor], tingido(cor, 0.06))).toBeGreaterThanOrEqual(4.5);
    expect(contraste(cores["texto-suave"], tingido(cor, 0.06))).toBeGreaterThanOrEqual(4.5);
  });

  it("a etiqueta Parcela da fatura tem pelo menos 4,5:1", () => {
    expect(contraste(cores["despesa-escura"], mistura(cores.despesa, cores.branco, 0.1))).toBeGreaterThanOrEqual(4.5);
  });

  // Linhas de transações: fundo espuma com valores em verde, vermelho e azul.
  it.each(["receita", "despesa", "investimento", "abismo"] as NomeCor[])("%s sobre espuma tem pelo menos 4,5:1", (cor) => {
    expect(contraste(cores[cor], cores.espuma)).toBeGreaterThanOrEqual(4.5);
  });

  // Ícone branco sobre o quadrado de cor forte dos indicadores.
  it.each(["receita", "despesa", "investimento"] as NomeCor[])("branco sobre %s tem pelo menos 4,5:1", (cor) => {
    expect(contraste(cores.branco, cores[cor])).toBeGreaterThanOrEqual(4.5);
  });
});

const modos: [string, Cores, Partial<Cores>][] = [
  ["claro", cores, {}],
  ["escuro", coresEscuras, letrasEscuras],
];

describe.each(modos)("contraste no modo %s", (_, paleta, letras) => {
  const letra = (cor: NomeCor) => letras[cor] ?? paleta[cor];
  const letrasDosCards: NomeCor[] = ["texto", "texto-suave", "tinta", "tinta-escura", "receita", "despesa", "investimento"];

  it.each(letrasDosCards.flatMap((cor) => (["superficie", "espuma"] as const).map((fundo) => [cor, fundo] as const)))("letra %s sobre %s", (cor, fundo) => {
    expect(contraste(letra(cor), paleta[fundo])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["tinta", "tinta-escura", "receita", "despesa", "investimento", "marcado", "abismo", "oceano"] as NomeCor[])("letra branca sobre %s", (fundo) => {
    expect(contraste(cores.branco, paleta[fundo])).toBeGreaterThanOrEqual(4.5);
  });

  it("aviso e botão cinza", () => {
    expect(contraste(paleta.aviso, paleta["aviso-fundo"])).toBeGreaterThanOrEqual(4.5);
    expect(contraste(paleta.aviso, paleta.superficie)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(paleta.texto, paleta.borda)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["tinta", "receita", "despesa", "investimento"] as NomeCor[])("barra e contorno %s aparecem no card (3:1)", (cor) => {
    expect(contraste(paleta[cor], paleta.superficie)).toBeGreaterThanOrEqual(3);
  });

  const dias = {
    comum: paleta.espuma,
    "fim de semana": mistura(paleta.borda, paleta.superficie, 0.5),
    feriado: mistura(paleta["aviso-fundo"], paleta.superficie, 0.7),
    selecionado: paleta.superficie,
  };
  const etiquetas = [["receita-escura", "receita"], ["despesa-escura", "despesa"], ["investimento-escuro", "investimento"], ["tinta-escura", "tinta"]] as const;

  it.each(Object.entries(dias))("etiquetas e nome do feriado no calendário, dia %s", (_dia, fundo) => {
    for (const [texto, tom] of etiquetas) expect(contraste(letra(texto), mistura(paleta[tom], fundo, 0.12)), texto).toBeGreaterThanOrEqual(4.5);
    expect(contraste(paleta.aviso, fundo)).toBeGreaterThanOrEqual(4.5);
  });
});
