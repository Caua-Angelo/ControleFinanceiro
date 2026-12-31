import { dadosFicticios } from "../ferramentas/lighthouse/apiFicticia";

// [dia, descrição, valor, categoria, cartão?, varia de um mês para o outro?]
const CATEGORIAS = [
  { id: 1, descricao: "Alimentação", finalidade: 1 }, { id: 2, descricao: "Lazer", finalidade: 1 }, { id: 3, descricao: "Mercado", finalidade: 1 },
  { id: 4, descricao: "Moradia", finalidade: 1 }, { id: 5, descricao: "Transporte", finalidade: 1 }, { id: 6, descricao: "Saúde", finalidade: 1 }, { id: 7, descricao: "Assinaturas", finalidade: 1 },
  { id: 20, descricao: "Salário", finalidade: 2 }, { id: 21, descricao: "Rendimentos", finalidade: 2 },
  { id: 30, descricao: "Renda fixa", finalidade: 3 }, { id: 31, descricao: "Fundos imobiliários", finalidade: 3 },
];
const MES: [number, string, number, number, number?, boolean?][] = [
  [1, "Internet", 99.9, 4], [2, "Almoço", 24, 1, 1], [3, "Feira", 82.4, 3, undefined, true], [5, "Salário", 6200, 20], [5, "Condomínio", 420, 4],
  [7, "Tesouro Selic", 1456.25, 30], [8, "YouTube", 8.98, 7], [8, "Conta de luz", 148.3, 4, undefined, true], [9, "MXRF11", 640, 31],
  [10, "Academia", 99.9, 6, 1], [10, "Mercado", 155.12, 3, undefined, true], [10, "Café", 10, 1, 1], [10, "Farmácia", 40, 6],
  [14, "Combustível", 120, 5, undefined, true], [15, "Rendimento MXRF11", 42.7, 21], [16, "Almoço", 24, 1, 1], [18, "Pizza", 74.5, 1, 2, true], [18, "Cinema", 58, 2, 2, true],
  [18, "Uber", 23.4, 5], [21, "Supermercado", 215.9, 3, 1, true], [22, "Freela", 350, 20], [24, "Presentes", 130, 2, 2], [26, "Padaria", 18.5, 1],
];
const FATOR = [1, 1.35, 0.8, 1.9, 0.7, 1.2, 1.5, 1, 0.9, 1.1, 1.3, 1];

export function dadosDaPrevia(hoje: Date) {
  const base = dadosFicticios(hoje) as Record<string, any>;
  const mes = (n: number) => new Date(Date.UTC(hoje.getFullYear(), hoje.getMonth() + n, 1)).toISOString().slice(0, 7);
  base["/categorias"] = CATEGORIAS;
  let id = 0;
  base["/transacoes"] = FATOR.flatMap((fator, i) =>
    MES.map(([dia, descricao, valor, categoriaId, cartaoId = null, varia]) => {
      const c = CATEGORIAS.find((x) => x.id === categoriaId)!;
      return {
        id: ++id, descricao, valor: Math.round(valor * (varia ? fator : 1) * 100) / 100, tipo: c.finalidade === 1 ? 2 : c.finalidade === 2 ? 1 : 3, usuarioId: 1, usuarioNome: "Ana Teste",
        categoriaId, categoriaDescricao: c.descricao, finalidadeCategoria: c.finalidade, data: `${mes(-i)}-${String(dia).padStart(2, "0")}T00:00:00`, cartaoId, recorrenciaId: null,
      };
    }),
  );
  base["/CompraParcelada"] = base["/CompraParcelada"].slice(0, 1).map((c: any) => ({ ...c, descricao: "Fone de ouvido", valorTotal: 780, parcelas: c.parcelas.map((p: any) => ({ ...p, valor: 65 })) }));
  base["/pagamentos-fatura"] = [];
  base["/metas"] = [
    { id: 1, nome: "Reserva de emergência", valor: 25000, guardado: 4000, desde: `${mes(-4)}-01`, prazo: `${mes(8)}-01` },
  ];
  base["/orcamentos"] = [{ categoriaId: null, valor: null, percentual: 30 }, { categoriaId: 3, valor: 500, percentual: null }, { categoriaId: 2, valor: 150, percentual: null }];
  delete base["/usuarios/me"].tema;
  return base;
}
