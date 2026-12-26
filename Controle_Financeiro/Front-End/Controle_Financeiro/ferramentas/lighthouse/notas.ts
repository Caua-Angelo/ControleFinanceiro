export type Aparelho = "celular" | "computador";

export const CATEGORIAS = {
  performance: "Desempenho",
  accessibility: "Acessibilidade",
  "best-practices": "Boas práticas",
  seo: "SEO",
} as const;

export type Categoria = keyof typeof CATEGORIAS;

/** Notas mínimas, de 0 a 100. A regra está em openspec/specs/qualidade-do-site. */
export const MINIMOS: Record<Aparelho, Record<Categoria, number>> = {
  celular: { performance: 70, accessibility: 100, "best-practices": 100, seo: 100 },
  computador: { performance: 95, accessibility: 100, "best-practices": 100, seo: 100 },
};

/** A parte do relatório do Lighthouse usada aqui. As notas vão de 0 a 1, ou são nulas se a medida não terminou. */
export interface Relatorio {
  categories: Partial<Record<Categoria, { score: number | null; auditRefs: { id: string; weight: number }[] }>>;
  audits: Record<string, { title: string; score: number | null; displayValue?: string; details?: { items?: unknown[] } }>;
}

export interface Resultado {
  categoria: Categoria;
  /** Nula se alguma medida não terminou. */
  nota: number | null;
  minimo: number;
  passou: boolean;
  /** O que tirou pontos. Só vem preenchido quando a nota não passou. */
  falhas: string[];
}

function nota(relatorio: Relatorio, categoria: Categoria): number | null {
  const score = relatorio.categories[categoria]?.score;
  return typeof score === "number" ? Math.round(score * 100) : null;
}

/**
 * A nota do conjunto: em desempenho, que varia de uma medida para a outra, a do meio; nas outras categorias, a pior.
 * Devolve também a medida que tirou essa nota.
 */
function escolher(relatorios: Relatorio[], categoria: Categoria): { relatorio: Relatorio; nota: number } | null {
  const medidas = relatorios.map((relatorio) => ({ relatorio, nota: nota(relatorio, categoria) }));
  const completas = medidas.filter((medida): medida is { relatorio: Relatorio; nota: number } => medida.nota !== null);
  if (completas.length === 0 || completas.length < medidas.length) return null;

  completas.sort((a, b) => a.nota - b.nota);
  return completas[categoria === "performance" ? Math.floor((completas.length - 1) / 2) : 0];
}

/** Onde está o problema: o trecho do HTML, a mensagem ou o endereço, conforme a regra. */
function local(item: unknown): string | undefined {
  const { node, description, message, url } = item as Record<string, unknown>;
  const trecho = (node as { snippet?: string } | undefined)?.snippet ?? description ?? message ?? url;
  return typeof trecho === "string" ? trecho.slice(0, 160) : undefined;
}

function falhas(relatorio: Relatorio, categoria: Categoria): string[] {
  const refs = relatorio.categories[categoria]?.auditRefs ?? [];
  return refs.flatMap(({ id, weight }) => {
    const regra = relatorio.audits[id];
    if (!regra || weight === 0 || regra.score === null || regra.score >= 0.9) return [];
    const locais = categoria === "performance" ? [] : (regra.details?.items ?? []).slice(0, 5).map(local);
    return [[regra.title, regra.displayValue].filter(Boolean).join(": "), ...locais.filter((texto) => texto !== undefined).map((texto) => `  ${texto}`)];
  }).flat();
}

/** Compara as medidas de uma tela com os mínimos do aparelho. */
export function conferirNotas(relatorios: Relatorio[], aparelho: Aparelho): Resultado[] {
  return (Object.keys(CATEGORIAS) as Categoria[]).map((categoria) => {
    const minimo = MINIMOS[aparelho][categoria];
    const escolhida = escolher(relatorios, categoria);
    if (!escolhida) return { categoria, nota: null, minimo, passou: false, falhas: ["A medida não terminou."] };

    const passou = escolhida.nota >= minimo;
    return { categoria, nota: escolhida.nota, minimo, passou, falhas: passou ? [] : falhas(escolhida.relatorio, categoria) };
  });
}

/** As linhas que aparecem no registro do CI para uma tela. */
export function descrever(tela: string, aparelho: Aparelho, resultados: Resultado[]): string {
  const notas = resultados.map(({ categoria, nota: valor }) => `${CATEGORIAS[categoria]} ${valor ?? "sem nota"}`).join(" · ");
  const problemas = resultados
    .filter(({ passou }) => !passou)
    .flatMap(({ categoria, nota: valor, minimo, falhas: motivos }) => [
      `  REPROVADO em ${CATEGORIAS[categoria]}: ${valor ?? "sem nota"}, o mínimo é ${minimo}`,
      ...motivos.map((motivo) => `    ${motivo}`),
    ]);
  return [`${tela} (${aparelho}): ${notas}`, ...problemas].join("\n");
}
