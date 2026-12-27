// Abre a Análise num navegador de verdade e procura números escritos por cima de outro número, de um ponto ou de um mês.
// O Vitest não vê isso, porque o jsdom não calcula posições; o Lighthouse e o WAVE também não acusam.
import { getChromePath } from "chrome-launcher";
import puppeteer, { type Page } from "puppeteer-core";

export interface Caixa {
  tipo: "numero" | "ponto" | "mes";
  texto: string;
  esquerda: number;
  direita: number;
  topo: number;
  base: number;
}

const PERIODOS = ["3 meses", "6 meses", "12 meses"];
const TELAS = { celular: { width: 390, height: 844 }, computador: { width: 1350, height: 940 } };
/** As bordas do texto têm um pouco de ar: encostar não é cobrir. */
const TOLERANCIA = 2;

const batem = (a: Caixa, b: Caixa) =>
  Math.min(a.direita, b.direita) - Math.max(a.esquerda, b.esquerda) > TOLERANCIA && Math.min(a.base, b.base) - Math.max(a.topo, b.topo) > TOLERANCIA;

/** Cada número que cobre outra coisa, em texto. Um mês pode encostar num ponto: o que não pode é cobrir um número. */
export function sobreposicoes(caixas: Caixa[]): string[] {
  return caixas.flatMap((a, i) =>
    caixas
      .slice(i + 1)
      .filter((b) => (a.tipo === "numero" || b.tipo === "numero") && batem(a, b))
      .map((b) => `${a.tipo} "${a.texto}" e ${b.tipo} "${b.texto}"`),
  );
}

const lerCaixas = (pagina: Page): Promise<Caixa[]> =>
  pagina.evaluate(`(() => {
    const caixa = (tipo, elemento) => {
      const area = document.createRange();
      area.selectNodeContents(elemento);
      const { left, right, top, bottom } = (tipo === "ponto" ? elemento : area).getBoundingClientRect();
      return { tipo, texto: elemento.textContent || "bolinha", esquerda: left, direita: right, topo: top, base: bottom };
    };
    const todos = (tipo, seletor) => [...document.querySelectorAll(seletor)].map((elemento) => caixa(tipo, elemento));
    return [
      ...todos("numero", "[data-testid=ponto-destaque] [data-testid=numero]"),
      ...todos("ponto", "[data-testid=ponto-destaque] [data-testid=bolinha]"),
      ...todos("mes", "[data-testid=mes-da-curva]"),
      ...todos("numero", "[role=slider] [data-testid=numero]").filter(({ esquerda, direita }) => direita > esquerda),
      ...todos("mes", "[data-testid=mes-da-barra]"),
    ];
  })()`) as Promise<Caixa[]>;

const botao = (pagina: Page, texto: string) => pagina.locator(`::-p-xpath(//button[normalize-space()="${texto}"])`);

/** Os dois gráficos do painel do topo: o seletor de cada mês e quantos meses há no período. */
const GRAFICOS = [
  { nome: "Gastos e investimentos", mes: "[data-testid=mes-da-curva]", quantos: (periodo: number) => periodo },
  { nome: "Proventos", mes: "[role=slider] [data-testid=mes]", quantos: (periodo: number) => periodo * 2 + 1 },
];

/** Confere os gráficos no celular e no computador, nos três períodos. Devolve os problemas encontrados. */
export async function conferirSobreposicoes(url: string): Promise<string[]> {
  const navegador = await puppeteer.launch({ executablePath: getChromePath(), args: ["--no-sandbox"] });
  const problemas: string[] = [];
  try {
    for (const [aparelho, viewport] of Object.entries(TELAS)) {
      const pagina = await navegador.newPage();
      await pagina.setViewport(viewport);
      await pagina.goto(url);
      for (const { nome, mes, quantos } of GRAFICOS) {
        await botao(pagina, nome).click();
        for (const periodo of PERIODOS) {
          await botao(pagina, periodo).click();
          await pagina.waitForFunction(`document.querySelectorAll("${mes}").length === ${quantos(parseInt(periodo))}`);
          await pagina.evaluate("document.fonts.ready.then(() => true)");
          // Com 12 meses, as barras só mostram o número do mês apontado.
          if (nome === "Proventos") await pagina.hover(`${mes}:last-child`);

          const caixas = await lerCaixas(pagina);
          const onde = `${nome}, ${aparelho}, ${periodo}`;
          if (!caixas.some(({ tipo }) => tipo === "numero")) problemas.push(`${onde}: nenhum número no gráfico`);
          problemas.push(...sobreposicoes(caixas).map((problema) => `${onde}: ${problema}`));
        }
      }
      await pagina.close();
    }
  } finally {
    await navegador.close();
  }
  return problemas;
}
