// Abre os gráficos num navegador de verdade e procura números e meses escritos por cima de outro texto ou de um ponto.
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

const PERIODOS = ["3m", "6m", "12m", "24m"];
const TELAS = { celular: { width: 390, height: 844 }, computador: { width: 1350, height: 940 } };
/** As bordas do texto têm um pouco de ar: encostar não é cobrir. */
const TOLERANCIA = 2;

const batem = (a: Caixa, b: Caixa) =>
  Math.min(a.direita, b.direita) - Math.max(a.esquerda, b.esquerda) > TOLERANCIA && Math.min(a.base, b.base) - Math.max(a.topo, b.topo) > TOLERANCIA;

/** Cada texto que cobre outra coisa. Um mês pode encostar num ponto: o que não pode é cobrir um número ou outro mês. */
export function sobreposicoes(caixas: Caixa[]): string[] {
  return caixas.flatMap((a, i) =>
    caixas
      .slice(i + 1)
      .filter((b) => (a.tipo === "numero" || b.tipo === "numero" || (a.tipo === "mes" && b.tipo === "mes")) && batem(a, b))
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
      ...todos("mes", "[data-testid=mes-do-eixo]"),
      ...todos("numero", "[data-testid=valor-da-coluna]"),
    ];
  })()`) as Promise<Caixa[]>;

const botao = (pagina: Page, texto: string) => pagina.locator(`::-p-xpath(//button[normalize-space()="${texto}"])`);

const ultimaMarca = (posicao: number) => `document.querySelector("[role=slider]")?.ariaValueMax === "${posicao}"`;

/** Os anos testados na simulação: o menor, o padrão e o maior. */
const ANOS = ["1", "5", "40"];

/** Confere os gráficos no celular e no computador, em todos os períodos. Devolve os problemas encontrados. */
export async function conferirSobreposicoes(urls: { analise: string; investimentos: string }): Promise<string[]> {
  const navegador = await puppeteer.launch({ executablePath: getChromePath(), args: ["--no-sandbox"] });
  const problemas: string[] = [];
  try {
    for (const [aparelho, viewport] of Object.entries(TELAS)) {
      const pagina = await navegador.newPage();
      await pagina.setViewport(viewport);

      /** Espera o gráfico do período aparecer e guarda o que estiver sobreposto. */
      const conferir = async (grafico: string, pronto: string, obrigatorio: Caixa["tipo"]) => {
        await pagina.waitForFunction(pronto);
        await pagina.evaluate("document.fonts.ready.then(() => true)");
        const caixas = await lerCaixas(pagina);
        const onde = `${grafico}, ${aparelho}`;
        if (!caixas.some(({ tipo }) => tipo === obrigatorio)) problemas.push(`${onde}: gráfico sem textos`);
        problemas.push(...sobreposicoes(caixas).map((problema) => `${onde}: ${problema}`));
      };

      await pagina.goto(urls.analise);
      await pagina.locator('button[aria-label^="Período da análise"]').click();
      for (const periodo of PERIODOS) {
        await botao(pagina, periodo).click();
        await conferir(`Gastos e investimentos, ${periodo}`, `document.querySelectorAll("[data-testid=coluna-da-curva]").length === ${parseInt(periodo)}`, "numero");
      }

      await pagina.goto(urls.investimentos);
      await pagina.locator('button[aria-label^="Período dos investimentos"]').click();
      for (const periodo of PERIODOS) {
        await botao(pagina, periodo).click();
        await conferir(`Proventos, ${periodo}`, ultimaMarca(parseInt(periodo) * 2), "mes");
      }

      await pagina.keyboard.press("Escape");
      await botao(pagina, "Simulação").click();
      for (const grafico of ["Patrimônio", "Proventos"]) {
        await pagina.locator(`::-p-xpath(//*[@aria-label="O que a simulação mostra"]/button[.="${grafico}"])`).click();
        for (const anos of ANOS) {
          await pagina.locator("aria/Tempo").fill(anos);
          await conferir(`Simulação, ${grafico}, ${anos} anos`, `document.querySelector("[data-testid=painel-dos-proventos] h2")?.textContent.includes("daqui a ${anos} ano")`, "mes");
        }
      }
      await pagina.close();
    }
  } finally {
    await navegador.close();
  }
  return problemas;
}
