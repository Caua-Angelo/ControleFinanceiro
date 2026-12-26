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
  "barra-receita": "#187A4F",
  "barra-despesa": "#C93A3A",
  "barra-investimento": "#2563A8",
  "barra-tinta": "#6D4AFF",
  "barra-prevista": "#B9A8FF",
  "na-barra": "#FFFFFF",
  "fatia-verde": "#0E9F8E",
  "fatia-laranja": "#D07A22",
  "fatia-rosa": "#C2418C",
  "fatia-azul": "#3B8FD9",
  "fatia-azul-clara": "#4F94DC",
  "fatia-cinza": "#7C8EA3",
  "investimento-claro": "#8CC4FF",
  branco: "#FFFFFF",
} as const;

export type NomeCor = keyof typeof cores;
export type Cores = Record<NomeCor, string>;

/** Cores do modo escuro: as que não mudam vêm da paleta clara. */
export const coresEscuras: Cores = {
  ...cores,
  abismo: "#1B3759",
  oceano: "#152C4A",
  espuma: "#315480",
  borda: "#4A6B96",
  "texto-suave": "#C6D4E4",
  receita: "#1C8354",
  investimento: "#2F70BA",
  superficie: "#24446C",
  texto: "#E9EFF6",
  marcado: "#4D719D",
  aviso: "#F5C466",
  "aviso-fundo": "#3D2F12",
  "barra-receita": "#3CC88A",
  "barra-despesa": "#F98585",
  "barra-investimento": "#72ABF0",
  "barra-tinta": "#A794FF",
  "barra-prevista": "#E2DBFF",
  "na-barra": "#0B1D33",
  "fatia-verde": "#2CC4AE",
  "fatia-laranja": "#EDA04F",
  "fatia-rosa": "#F07FBC",
  "fatia-azul": "#72ABF0",
  "fatia-azul-clara": "#B9D9FF",
  "fatia-cinza": "#B4C3D3",
};

/** No modo escuro, as letras destas cores (classes text-*) são mais claras que os fundos (bg-*). No claro são iguais. */
export const letrasEscuras = {
  tinta: "#D0C5FF",
  "tinta-escura": "#D0C5FF",
  receita: "#5BE5A6",
  "receita-escura": "#5BE5A6",
  despesa: "#FFB8B8",
  "despesa-escura": "#FFB8B8",
  investimento: "#A6CEF9",
  "investimento-escuro": "#A6CEF9",
} as const satisfies Partial<Cores>;
