// Paleta Octapod. Os mesmos valores estão no @theme de src/index.css (o teste cores.test.ts confere).
// Este é o único arquivo de src com cores em hex: use as classes do Tailwind (bg-tinta, text-receita...)
// e recorra a estas constantes só onde uma classe não serve, como nas props dos gráficos. Numa tela, pegue-as com useCores, que segue o modo claro ou escuro.
export const cores = {
  abismo: "#0B1D33",
  oceano: "#13385E",
  tinta: "#6D4AFF",
  "tinta-escura": "#5A38E6",
  "tinta-clara": "#B9A8FF",
  espuma: "#F2F6FA",
  borda: "#D5DFEA",
  "texto-suave": "#4A5D73",
  receita: "#187A4F",
  "receita-escura": "#11633F",
  "receita-clara": "#4ADE9A",
  despesa: "#C93A3A",
  "despesa-escura": "#AD2B2B",
  "despesa-clara": "#FF7B7B",
  investimento: "#2563A8",
  "investimento-escuro": "#1D5391",
  superficie: "#FFFFFF",
  texto: "#0B1D33",
  marcado: "#0B1D33",
  aviso: "#973C00",
  "aviso-fundo": "#FEF3C6",
  branco: "#FFFFFF",
} as const;

export type NomeCor = keyof typeof cores;
export type Cores = Record<NomeCor, string>;

/** Cores do modo escuro: as que não mudam vêm da paleta clara. */
export const coresEscuras: Cores = {
  ...cores,
  abismo: "#0E1927",
  oceano: "#0A121D",
  espuma: "#1C2B3D",
  borda: "#354A62",
  "texto-suave": "#A3B5C8",
  receita: "#1C8354",
  investimento: "#2F70BA",
  superficie: "#131F2E",
  texto: "#E9EFF6",
  marcado: "#3B5169",
  aviso: "#F5C466",
  "aviso-fundo": "#3D2F12",
};

/** No modo escuro, as letras destas cores (classes text-*) são mais claras que os fundos (bg-*). No claro são iguais. */
export const letrasEscuras = {
  tinta: "#B9A8FF",
  "tinta-escura": "#B9A8FF",
  receita: "#4ADE9A",
  "receita-escura": "#4ADE9A",
  despesa: "#FF8A8A",
  "despesa-escura": "#FF8A8A",
  investimento: "#7FB5F2",
  "investimento-escuro": "#7FB5F2",
} as const satisfies Partial<Cores>;
