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
    ["branco", "balao"],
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

  const barras: NomeCor[] = ["barra-tinta", "barra-receita", "barra-despesa", "barra-investimento"];

  it.each(barras)("%s, usada em barras e contornos, aparece no card (3:1)", (cor) => {
    expect(contraste(paleta[cor], paleta.superficie)).toBeGreaterThanOrEqual(3);
  });

  it.each(["resumo-receita", "resumo-despesa", "resumo-investimento"] as NomeCor[])("%s, usada nos valores e na barra do Resumo, aparece no card e atrás da letra", (cor) => {
    expect(contraste(paleta[cor], paleta.superficie)).toBeGreaterThanOrEqual(4.5);
    expect(contraste(paleta["na-barra"], paleta[cor])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["resumo-receita-forte", "resumo-despesa-forte", "resumo-investimento-forte"] as NomeCor[])("%s, a outra ponta do degradê da barra, aparece no card (3:1) e atrás da letra", (cor) => {
    expect(contraste(paleta[cor], paleta.superficie)).toBeGreaterThanOrEqual(3);
    expect(contraste(paleta["na-barra"], paleta[cor])).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["barra-tinta", "barra-receita", "barra-despesa"] as NomeCor[])("%s aparece sobre o trilho da barra (3:1)", (cor) => {
    expect(contraste(paleta[cor], paleta.trilho)).toBeGreaterThanOrEqual(3);
  });

  it("letra roxa no botão suave (15% e 20% de roxo)", () => {
    for (const parte of [0.15, 0.2]) expect(contraste(letra("tinta-escura"), mistura(paleta["barra-tinta"], paleta.superficie, parte))).toBeGreaterThanOrEqual(4.5);
  });

  const fatias: NomeCor[] = ["fatia-verde", "fatia-laranja", "fatia-rosa", "fatia-azul", "fatia-azul-clara", "fatia-cinza"];

  it.each(fatias)("%s, usada nas roscas da Análise, aparece no card (3:1)", (cor) => {
    expect(contraste(paleta[cor], paleta.superficie)).toBeGreaterThanOrEqual(3);
  });

  it.each(["barra-tinta", ...fatias.filter((cor) => cor !== "fatia-azul-clara")] as NomeCor[])("ícone de categoria sobre %s (3:1)", (cor) => {
    expect(contraste(paleta.superficie, paleta[cor])).toBeGreaterThanOrEqual(3);
  });

  it("as curvas da Análise e as letras brancas aparecem no painel escuro", () => {
    for (const cor of ["despesa-clara", "investimento-claro"] as const) expect(contraste(paleta[cor], paleta.abismo), cor).toBeGreaterThanOrEqual(3);
    expect(contraste(cores.branco, paleta.abismo)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(barras)("letra dentro da %s", (cor) => {
    expect(contraste(paleta["na-barra"], paleta[cor])).toBeGreaterThanOrEqual(4.5);
  });

  const dias = {
    parado: paleta.superficie,
    "com o mouse em cima": mistura(paleta.espuma, paleta.superficie, 0.6),
    escolhido: mistura(paleta["barra-tinta"], paleta.superficie, 0.16),
  };

  it.each(Object.entries(dias))("letras do calendário, dia %s", (_dia, fundo) => {
    for (const cor of ["texto", "texto-suave", "receita-escura", "despesa-escura", "investimento-escuro", "tinta-escura", "aviso"] as const)
      expect(contraste(letra(cor), fundo), cor).toBeGreaterThanOrEqual(4.5);
  });
});
