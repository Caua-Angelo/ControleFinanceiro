// Dados inventados para o Lighthouse medir as telas com login sem usar a API nem uma conta de verdade.

const DESPESA = 1;
const RECEITA = 2;
const INVESTIMENTO = 3;

const MESES_COM_LANCAMENTOS = 7;

const CATEGORIAS = [
  { id: 1, descricao: "Alimentação", finalidade: DESPESA },
  { id: 2, descricao: "Lazer", finalidade: DESPESA },
  { id: 3, descricao: "Mercado", finalidade: DESPESA },
  { id: 4, descricao: "Moradia", finalidade: DESPESA },
  { id: 5, descricao: "Transporte", finalidade: DESPESA },
  { id: 20, descricao: "Salário", finalidade: RECEITA },
  { id: 21, descricao: "Rendimentos", finalidade: RECEITA },
  { id: 27, descricao: "Vendas", finalidade: RECEITA },
  { id: 30, descricao: "Renda fixa", finalidade: INVESTIMENTO },
  { id: 31, descricao: "Ações e fundos", finalidade: INVESTIMENTO },
];

/** Tipo da transação de cada finalidade: na API, receita é 1 e despesa é 2. */
const TIPO: Record<number, number> = { [RECEITA]: 1, [DESPESA]: 2, [INVESTIMENTO]: 3 };

const LANCAMENTOS_DO_MES = [
  { dia: 3, descricao: "Feira da semana", valor: 182.4, categoriaId: 3 },
  { dia: 5, descricao: "Salário", valor: 6200, categoriaId: 20 },
  { dia: 6, descricao: "Aluguel", valor: 1650, categoriaId: 4 },
  { dia: 7, descricao: "Tesouro Selic", valor: 700, categoriaId: 30 },
  { dia: 8, descricao: "Conta de luz", valor: 148.3, categoriaId: 4 },
  { dia: 10, descricao: "Almoço no centro", valor: 38.9, categoriaId: 1, cartaoId: 1 },
  { dia: 12, descricao: "Supermercado", valor: 415.9, categoriaId: 3, cartaoId: 1 },
  { dia: 14, descricao: "Combustível", valor: 210, categoriaId: 5, cartaoId: 2 },
  { dia: 15, descricao: "MXRF11", valor: 42.7, categoriaId: 21 },
  { dia: 18, descricao: "Pizza", valor: 74.5, categoriaId: 1, cartaoId: 2 },
  { dia: 19, descricao: "Cinema", valor: 58, categoriaId: 2, cartaoId: 2 },
];

/** "YYYY-MM" do mês que fica a `distancia` meses de `hoje`. */
function mes(hoje: Date, distancia: number): string {
  return new Date(Date.UTC(hoje.getFullYear(), hoje.getMonth() + distancia, 1)).toISOString().slice(0, 7);
}

function transacoes(hoje: Date) {
  const passados = Array.from({ length: MESES_COM_LANCAMENTOS }, (_, i) => ({ anoMes: mes(hoje, -i), lancamentos: LANCAMENTOS_DO_MES }));
  const proventosFuturos = [1, 2, 4].map((i) => ({ anoMes: mes(hoje, i), lancamentos: LANCAMENTOS_DO_MES.filter(({ categoriaId }) => categoriaId === 21) }));
  return [...passados, ...proventosFuturos].flatMap(({ anoMes, lancamentos }, i) =>
    lancamentos.map(({ dia, categoriaId, cartaoId = null, ...lancamento }, j) => {
      const categoria = CATEGORIAS.find(({ id }) => id === categoriaId)!;
      return {
        ...lancamento,
        id: i * LANCAMENTOS_DO_MES.length + j + 1,
        tipo: TIPO[categoria.finalidade],
        usuarioId: 1,
        usuarioNome: "Ana Teste",
        categoriaId,
        categoriaDescricao: categoria.descricao,
        finalidadeCategoria: categoria.finalidade,
        data: `${anoMes}-${String(dia).padStart(2, "0")}T00:00:00`,
        cartaoId,
        recorrenciaId: null,
      };
    }),
  );
}

/** Compras e uma venda com quantidade, para a carteira e a lista de vendas aparecerem. */
function operacoes(hoje: Date) {
  const operacao = (id: number, meses: number, descricao: string, valor: number, quantidade: number, categoriaId: number) => {
    const categoria = CATEGORIAS.find((c) => c.id === categoriaId)!;
    return {
      id, descricao, valor, quantidade, tipo: TIPO[categoria.finalidade], usuarioId: 1, usuarioNome: "Ana Teste", categoriaId,
      categoriaDescricao: categoria.descricao, finalidadeCategoria: categoria.finalidade, data: `${mes(hoje, meses)}-01T00:00:00`, cartaoId: null, recorrenciaId: null,
    };
  };
  return [
    operacao(5001, -6, "MXRF11", 2070, 200, 31),
    operacao(5002, -5, "PETR4", 3200, 100, 31),
    operacao(5003, -4, "PETR4", 1480, 40, 27),
    operacao(5004, -3, "VALE3", 1240, 20, 31),
  ];
}

/** Gastos e investimentos de 12 meses, do mais antigo ao último e repetidos no ano antes deles, com valores zerados, pequenos e vizinhos parecidos. */
const MESES_APERTADOS = [
  [310, 700], [290, 0], [420, 150], [300, 960], [350, 300], [410, 640],
  [290, 960], [280, 150], [224, 530], [520, 0], [2100, 5600], [2273, 5704],
];

/** Proventos de 25 meses, com o atual no meio: valores altos, vizinhos parecidos, zerados e de poucos reais. */
const PROVENTOS_APERTADOS = [900, 950, 0, 940, 2, 960, 955, 0.4, 0, 899, 950, 940, 900, 960, 955, 2, 2, 0, 940, 950, 960, 0, 2, 900, 950];

/** Os mesmos dados, com lançamentos que deixam os números do gráfico da Análise perto do zero e uns dos outros. */
export function dadosComMesesApertados(hoje: Date): Record<string, unknown> {
  const lancamento = (id: number, anoMes: string, valor: number, categoriaId: number) => {
    const { descricao, finalidade } = CATEGORIAS.find((categoria) => categoria.id === categoriaId)!;
    return {
      id, descricao, valor, tipo: TIPO[finalidade], usuarioId: 1, usuarioNome: "Ana Teste", categoriaId,
      categoriaDescricao: descricao, finalidadeCategoria: finalidade, data: `${anoMes}-05T00:00:00`, cartaoId: null, recorrenciaId: null,
    };
  };
  const lancamentos = [...MESES_APERTADOS, ...MESES_APERTADOS].flatMap(([gastos, investimentos], i) => {
    const anoMes = mes(hoje, i - 2 * MESES_APERTADOS.length);
    return [lancamento(2 * i + 1, anoMes, gastos, 3), ...(investimentos ? [lancamento(2 * i + 2, anoMes, investimentos, 30)] : [])];
  });
  const proventos = PROVENTOS_APERTADOS.flatMap((valor, i) => (valor ? [lancamento(1000 + i, mes(hoje, i - 12), valor, 21)] : []));
  return { ...dadosFicticios(hoje), "/transacoes": [...lancamentos, ...proventos], "/CompraParcelada": [] };
}

function compraParcelada(hoje: Date, id: number, descricao: string, quantidadeParcelas: number, valorDaParcela: number, pagas: number, cartaoId: number) {
  return {
    id,
    descricao,
    valorTotal: valorDaParcela * quantidadeParcelas,
    quantidadeParcelas,
    dataCompra: `${mes(hoje, -pagas)}-02T00:00:00`,
    cartaoId,
    categoriaId: 2,
    parcelas: Array.from({ length: quantidadeParcelas }, (_, i) => ({
      id: id * 100 + i,
      numero: i + 1,
      valor: valorDaParcela,
      dataVencimento: `${mes(hoje, i - pagas)}-10T00:00:00`,
      paga: i < pagas,
    })),
  };
}

/** O que a API responde a cada consulta feita pelas telas medidas. */
export function dadosFicticios(hoje: Date): Record<string, unknown> {
  return {
    "/categorias": CATEGORIAS,
    "/transacoes": [...transacoes(hoje), ...operacoes(hoje)],
    // Sem logo, para a tela não pedir imagem que aqui não existe.
    "/cotacoes": { buscadosEm: hoje.toISOString(), precos: { MXRF11: 9.8, PETR4: 41.8, VALE3: 58.2 }, semLogo: ["MXRF11", "PETR4", "VALE3"] },
    "/Cartao": [
      { id: 1, nome: "Cartão azul", imagem: "", diaFechamento: 3, diaVencimento: 10, limite: 8000 },
      { id: 2, nome: "Cartão verde", imagem: "", diaFechamento: 5, diaVencimento: 12 },
    ],
    "/CompraParcelada": [compraParcelada(hoje, 1, "Notebook", 12, 300, 4, 1), compraParcelada(hoje, 2, "Geladeira", 10, 240, 2, 2)],
    // Parte da fatura deste mês, já paga.
    "/pagamentos-fatura": [{ id: 1, cartaoId: 1, mes: `${mes(hoje, 0)}-01`, valor: 150, data: `${mes(hoje, 0)}-01` }],
    "/metas": [{ id: 1, nome: "Reserva de emergência", valor: 15000, guardado: 4000, desde: `${mes(hoje, -4)}-01`, prazo: `${mes(hoje, 6)}-01` }],
    "/orcamentos": [
      { categoriaId: null, valor: null, percentual: 70 },
      { categoriaId: 3, valor: 1000, percentual: null },
      { categoriaId: 2, valor: 200, percentual: null },
    ],
    "/recorrencias": [
      {
        id: 1,
        descricao: "Aluguel",
        valor: 1650,
        tipo: TIPO[DESPESA],
        categoriaId: 4,
        categoriaDescricao: "Moradia",
        cartaoId: null,
        cartaoNome: null,
        diaDoMes: 6,
        proximaData: `${mes(hoje, 1)}-06`,
        mesFinal: null,
        situacao: "ativa",
      },
    ],
    "/usuarios/me": { id: 1, nome: "Ana Teste", dataNascimento: "1995-04-10", email: "ana@teste.com", emailConfirmado: true, tema: "claro" },
    "/versao": { commit: null },
    "/admin/usuarios": [
      { id: 1, nome: "Ana Teste", email: "ana@teste.com", criadoEm: null, emailConfirmado: true, temSenha: true, entraComGoogle: true, lancamentos: 412, dono: true, bloqueada: false, ultimoAcesso: "2027-01-01" },
      { id: 3, nome: "Marina Lopes", email: "marina@teste.com", criadoEm: "2027-01-01T12:00:00Z", emailConfirmado: false, temSenha: true, entraComGoogle: false, lancamentos: 0, dono: false, bloqueada: true, ultimoAcesso: "2027-01-01" },
      { id: 2, nome: "Rafael Nunes", email: "rafael@teste.com", criadoEm: "2026-12-31T12:00:00Z", emailConfirmado: true, temSenha: false, entraComGoogle: true, lancamentos: 23, dono: false, bloqueada: false, ultimoAcesso: null },
    ],
  };
}

const base64url = (texto: string) => Buffer.from(texto).toString("base64url");

/** Um login que não vale em nenhuma API: não tem assinatura. */
export const TOKEN_FICTICIO = [base64url('{"alg":"none"}'), base64url('{"exp":4102444800,"sub":"1","nameid":"1"}'), "x"].join(".");
