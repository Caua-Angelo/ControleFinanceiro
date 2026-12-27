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
    ];
  })()`) as Promise<Caixa[]>;

/** Confere o gráfico no celular e no computador, nos três períodos. Devolve os problemas encontrados. */
export async function conferirSobreposicoes(url: string): Promise<string[]> {
  const navegador = await puppeteer.launch({ executablePath: getChromePath(), args: ["--no-sandbox"] });
  const problemas: string[] = [];
  try {
    for (const [aparelho, viewport] of Object.entries(TELAS)) {
      const pagina = await navegador.newPage();
      await pagina.setViewport(viewport);
      await pagina.goto(url);
      for (const periodo of PERIODOS) {
        await pagina.locator(`::-p-xpath(//button[normalize-space()="${periodo}"])`).click();
        const meses = parseInt(periodo);
        await pagina.waitForFunction(`document.querySelectorAll("[data-testid=mes-da-curva]").length === ${meses}`);
        await pagina.evaluate("document.fonts.ready.then(() => true)");

        const caixas = await lerCaixas(pagina);
        if (!caixas.some(({ tipo }) => tipo === "numero")) problemas.push(`${aparelho}, ${periodo}: nenhum número no gráfico`);
        problemas.push(...sobreposicoes(caixas).map((problema) => `${aparelho}, ${periodo}: ${problema}`));
      }
      await pagina.close();
    }
  } finally {
    await navegador.close();
  }
  return problemas;
}
