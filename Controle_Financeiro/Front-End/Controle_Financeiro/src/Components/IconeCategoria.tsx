const PONTINHOS = "M6 12h.01M12 12h.01M18 12h.01";

/** Desenho de cada categoria fixa de gasto e de investimento, pelo nome. */
const DESENHOS: Record<string, string> = {
  Assinaturas: "M3 5h18v12H3ZM10 8.5v5l4.5-2.5ZM8 21h8",
  "Carro e moto": "M4 16v-4l2-5.5h12l2 5.5v4ZM4 12h16M6.5 16v2.5M17.5 16v2.5M7.5 14h.01M16.5 14h.01",
  "Casa e eletrônicos": "M3 5h18v11H3ZM12 16v4M8.5 20h7",
  "Contas da casa": "M13 3 5 14h6l-1 7 8-11h-6Z",
  "Cuidados pessoais": "M12 3l2 6.5 6.5 2-6.5 2-2 6.5-2-6.5-6.5-2 6.5-2Z",
  Educação: "M2.5 9.5 12 5l9.5 4.5L12 14ZM6.5 11.5V16c3 2.5 8 2.5 11 0v-4.5",
  "Empréstimos e dívidas": "M19 5 5 19M7.5 9.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM16.5 18.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  "Família e filhos": "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20c0-4 3-6 6.5-6s6.5 2 6.5 6M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5c2 .8 3.5 2.5 3.5 5.5",
  "Impostos e tarifas": "M6 3h8l4 4v14H6ZM14 3v4h4M9 12h6M9 16h6",
  Lazer: "M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4ZM14 7v2M14 11v2M14 15v2",
  Mercado: "M3 4h2.5l2.2 11h10.6l2.2-7.5H6.3M9 20h.01M17 20h.01",
  Moradia: "M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6",
  Pets: "M12 12c-3 0-5 3-5 5.2 0 2 2 2.3 5 2.3s5-.3 5-2.3C17 15 15 12 12 12ZM5 10.5v1M9.5 6v1M14.5 6v1M19 10.5v1",
  "Presentes e doações": "M3 8h18v4H3ZM5 12v8h14v-8M12 8v12M12 8C8 8 6.5 7 6.5 5.5S10 3 12 8c2-5 5.5-4 5.5-2.5S16 8 12 8Z",
  "Restaurantes e delivery": "M7 3v7M4.5 3v4.5a2.5 2.5 0 0 0 5 0V3M7 10v11M17 21v-7M17 14c-2 0-3-1.5-3-5s1-6 3-6Z",
  "Roupas e acessórios": "M9 4 3.5 7l2 4L8 10v10h8V10l2.5 1 2-4L15 4a3 3 0 0 1-6 0Z",
  Saúde: "M12 20S4 15 4 9.2A4.2 4.2 0 0 1 12 7a4.2 4.2 0 0 1 8 2.2C20 15 12 20 12 20Z",
  Transporte: "M6 4h12a2 2 0 0 1 2 2v11H4V6a2 2 0 0 1 2-2ZM4 12h16M7 17v3M17 17v3M8 14.5h.01M16 14.5h.01",
  Viagens: "M21 3 3 10.5l6 3 3 6.5ZM9 13.5 21 3",
  Outros: PONTINHOS,
  "Ações e fundos": "M4 18l5-6 4 3 7-9M15 6h5v5",
  Criptomoedas: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 8h4a2 2 0 0 1 0 4h-4Zm0 4h4.5a2 2 0 0 1 0 4H9.5Z",
  Previdência: "M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9ZM12 12v6.5a2 2 0 0 0 4 0",
  "Renda fixa": "M6 11h12v9H6ZM8.5 11V8a3.5 3.5 0 0 1 7 0v3",
  "Reserva de emergência": "M12 3l7.5 3v5.5c0 5-3.5 8-7.5 9.5-4-1.5-7.5-4.5-7.5-9.5V6Z",
  "Outros investimentos": PONTINHOS,
};

/** Nome sem desenho, como "Outras", vira três pontinhos. */
export function IconeCategoria({ nome, className = "size-5" }: { nome: string; className?: string }) {
  const desenho = DESENHOS[nome] ?? PONTINHOS;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={desenho === PONTINHOS ? 3 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={`shrink-0 ${className}`}
    >
      <path d={desenho} />
    </svg>
  );
}
