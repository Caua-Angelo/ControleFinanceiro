import { describe, expect, it } from "vitest";
import { conferirNotas, descrever, type Categoria, type Relatorio } from "./notas";

/** Relatório com 100 em tudo, menos nas categorias informadas. */
function relatorio(notas: Partial<Record<Categoria, number | null>> = {}): Relatorio {
  const categoria = (id: Categoria, regra: string) => ({ score: id in notas ? notas[id]! : 1, auditRefs: [{ id: regra, weight: 1 }] });
  return {
    categories: {
      performance: categoria("performance", "largest-contentful-paint"),
      accessibility: categoria("accessibility", "label"),
      "best-practices": categoria("best-practices", "errors-in-console"),
      seo: categoria("seo", "robots-txt"),
    },
    audits: {
      "largest-contentful-paint": { title: "Largest Contentful Paint", score: 0.2, displayValue: "6.0 s" },
      label: { title: "Form elements do not have labels", score: 0, details: { items: [{ node: { snippet: '<input type="email">' } }] } },
      "errors-in-console": { title: "Browser errors were logged", score: 0, details: { items: [{ description: "404 (Not Found)" }] } },
      "robots-txt": { title: "robots.txt is not valid", score: 0, details: { items: [{ message: "Syntax not understood" }, {}] } },
    },
  };
}

const daCategoria = (relatorios: Relatorio[], categoria: Categoria, aparelho: "celular" | "computador" = "celular") =>
  conferirNotas(relatorios, aparelho).find((resultado) => resultado.categoria === categoria)!;

describe("conferirNotas", () => {
  it("passa com a nota igual ao mínimo", () => {
    expect(conferirNotas([relatorio({ performance: 0.7 })], "celular").every(({ passou }) => passou)).toBe(true);
    expect(conferirNotas([relatorio({ performance: 0.95 })], "computador").every(({ passou }) => passou)).toBe(true);
  });

  it.each([
    ["performance", 0.69, "celular"],
    ["performance", 0.94, "computador"],
    ["accessibility", 0.99, "celular"],
    ["best-practices", 0.96, "computador"],
    ["seo", 0.92, "celular"],
  ] as const)("reprova %s com %d no %s", (categoria, nota, aparelho) => {
    expect(daCategoria([relatorio({ [categoria]: nota })], categoria, aparelho)).toMatchObject({ passou: false, nota: Math.round(nota * 100) });
  });

  it("em desempenho vale a medida do meio, em qualquer ordem", () => {
    const medidas = [relatorio({ performance: 0.8 }), relatorio({ performance: 0.4 }), relatorio({ performance: 0.75 })];
    expect(daCategoria(medidas, "performance")).toMatchObject({ nota: 75, passou: true });

    const lentas = [relatorio({ performance: 0.6 }), relatorio({ performance: 0.9 }), relatorio({ performance: 0.5 })];
    expect(daCategoria(lentas, "performance")).toMatchObject({ nota: 60, passou: false });
  });

  it("nas outras categorias vale a pior medida", () => {
    expect(daCategoria([relatorio(), relatorio({ accessibility: 0.98 }), relatorio()], "accessibility")).toMatchObject({ nota: 98, passou: false });
  });

  it("reprova quando uma medida não termina", () => {
    const medidas = [relatorio(), relatorio({ performance: null }), relatorio()];
    expect(daCategoria(medidas, "performance")).toMatchObject({ nota: null, passou: false });
    expect(daCategoria([], "seo").passou).toBe(false);
    expect(daCategoria([{ categories: {}, audits: {} }], "seo").passou).toBe(false);
  });
});

describe("descrever", () => {
  const texto = (relatorios: Relatorio[]) => descrever("Cartões", "celular", conferirNotas(relatorios, "celular"));

  it("numa tela aprovada mostra só as notas", () => {
    expect(texto([relatorio()])).toBe("Cartões (celular): Desempenho 100 · Acessibilidade 100 · Boas práticas 100 · SEO 100");
  });

  it("numa tela reprovada diz a categoria, a nota, o mínimo e o que falhou", () => {
    expect(texto([relatorio({ accessibility: 0.98 })]).split("\n").slice(1)).toEqual([
      "  REPROVADO em Acessibilidade: 98, o mínimo é 100",
      "    Form elements do not have labels",
      '      <input type="email">',
    ]);
    expect(texto([relatorio({ performance: 0.5 })])).toContain("    Largest Contentful Paint: 6.0 s");
    expect(texto([relatorio({ seo: 0.9 })])).toContain("      Syntax not understood");
    expect(texto([relatorio({ "best-practices": 0.9 })])).toContain("      404 (Not Found)");
  });

  it("diz quando a medida não terminou", () => {
    expect(texto([relatorio({ seo: null })])).toContain("REPROVADO em SEO: sem nota, o mínimo é 100\n    A medida não terminou.");
  });
});
