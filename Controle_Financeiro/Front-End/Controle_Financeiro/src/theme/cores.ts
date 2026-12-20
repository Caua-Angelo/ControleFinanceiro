// Paleta Octapod. Os mesmos valores estão no @theme de src/index.css (o teste cores.test.ts confere).
// Este é o único arquivo de src com cores em hex: use as classes do Tailwind (bg-tinta, text-receita...)
// e recorra a estas constantes só onde uma classe não serve, como nas props dos gráficos.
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
  "receita-clara": "#4ADE9A",
  despesa: "#C93A3A",
  "despesa-clara": "#FF7B7B",
  investimento: "#2563A8",
  branco: "#FFFFFF",
} as const;

export type NomeCor = keyof typeof cores;
