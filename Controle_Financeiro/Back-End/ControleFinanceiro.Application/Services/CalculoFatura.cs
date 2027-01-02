using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Application.Services
{
    public record FaturaCalculada(int CartaoId, string CartaoNome, DateOnly Mes, decimal Total, decimal Falta, bool Paga, DateOnly Vencimento, DateOnly Pagamento);

    /// <summary>
    /// As mesmas contas da aba Cartões do site (Utils/fatura.ts, mesesLancamento.ts e diasUteis.ts).
    /// O arquivo src/Utils/exemplosDeFatura.json do site é conferido pelos testes dos dois lados.
    /// </summary>
    public static class CalculoFatura
    {
        /// <summary>Mês da fatura de uma compra à vista: depois do dia de fechamento, vai para o mês seguinte.</summary>
        public static DateOnly MesDaCompra(DateOnly data, int diaFechamento)
        {
            var mes = new DateOnly(data.Year, data.Month, 1);
            return data.Day > diaFechamento ? mes.AddMonths(1) : mes;
        }

        /// <summary>Vencimento do cartão no mês; em mês curto, vale o último dia.</summary>
        public static DateOnly VencimentoNoMes(int diaVencimento, DateOnly mes) =>
            new(mes.Year, mes.Month, Math.Min(diaVencimento, DateTime.DaysInMonth(mes.Year, mes.Month)));

        /// <summary>
        /// Crédito que chega à fatura do mês: quando as devoluções de uma fatura passam das compras e parcelas dela,
        /// a diferença abate a fatura seguinte do mesmo cartão, e assim por diante até acabar.
        /// Devolução entra em <paramref name="compras"/> com valor negativo.
        /// </summary>
        public static decimal CreditoAnterior(CartaoDaFatura cartao, IEnumerable<CompraNoCartao> compras, IEnumerable<ParcelaNoCartao> parcelas, DateOnly mes)
        {
            var inicio = new DateOnly(mes.Year, mes.Month, 1);
            var porMes = new SortedDictionary<DateOnly, decimal>();
            foreach (var compra in compras.Where(c => c.CartaoId == cartao.Id))
            {
                var mesDaCompra = MesDaCompra(compra.Data, cartao.DiaFechamento);
                if (mesDaCompra < inicio)
                    porMes[mesDaCompra] = porMes.GetValueOrDefault(mesDaCompra) + compra.Valor;
            }
            foreach (var parcela in parcelas.Where(p => p.CartaoId == cartao.Id))
            {
                var mesDaParcela = new DateOnly(parcela.Vencimento.Year, parcela.Vencimento.Month, 1);
                if (mesDaParcela < inicio)
                    porMes[mesDaParcela] = porMes.GetValueOrDefault(mesDaParcela) + parcela.Valor;
            }

            // Um mês sem nada no meio não muda o crédito, que só acaba quando é usado.
            var credito = 0m;
            foreach (var soma in porMes.Values)
            {
                var saldo = soma - credito;
                credito = saldo < 0 ? -saldo : 0;
            }
            return credito;
        }

        /// <summary>Faturas do mês de cada cartão; cartão sem compra no mês fica de fora.</summary>
        public static IReadOnlyList<FaturaCalculada> FaturasDoMes(
            IEnumerable<CartaoDaFatura> cartoes,
            IEnumerable<CompraNoCartao> compras,
            IEnumerable<ParcelaNoCartao> parcelas,
            IEnumerable<PagamentoDaFatura> pagamentos,
            DateOnly mes)
        {
            var inicio = new DateOnly(mes.Year, mes.Month, 1);
            var listaCompras = compras.ToList();
            var listaParcelas = parcelas.ToList();
            var listaPagamentos = pagamentos.ToList();
            var resultado = new List<FaturaCalculada>();

            foreach (var cartao in cartoes)
            {
                var aVista = listaCompras
                    .Where(c => c.CartaoId == cartao.Id && MesDaCompra(c.Data, cartao.DiaFechamento) == inicio)
                    .ToList();
                var doMes = listaParcelas
                    .Where(p => p.CartaoId == cartao.Id && p.Vencimento.Year == inicio.Year && p.Vencimento.Month == inicio.Month)
                    .ToList();
                var credito = CreditoAnterior(cartao, listaCompras, listaParcelas, inicio);
                if (aVista.Count + doMes.Count == 0 && credito == 0)
                    continue;

                // Com mais devolução e crédito do que compras, a fatura fica em zero e a diferença vai para a seguinte.
                var total = Math.Max(0, aVista.Sum(c => c.Valor) + doMes.Sum(p => p.Valor) - credito);
                var pagoNoCarne = doMes.Where(p => p.Paga).Sum(p => p.Valor);
                var pagoRegistrado = listaPagamentos
                    .Where(p => p.CartaoId == cartao.Id && p.Mes.Year == inicio.Year && p.Mes.Month == inicio.Month)
                    .Sum(p => p.Valor);
                var resto = Math.Round(total - pagoNoCarne - pagoRegistrado, 2, MidpointRounding.AwayFromZero);
                var vencimento = VencimentoNoMes(cartao.DiaVencimento, inicio);

                resultado.Add(new FaturaCalculada(
                    cartao.Id, cartao.Nome, inicio, total, Math.Max(0, resto), resto <= 0,
                    vencimento, DiasUteis.ProximoDiaUtil(vencimento)));
            }

            return resultado;
        }
    }

    /// <summary>Feriados bancários nacionais e dias úteis, como no site.</summary>
    public static class DiasUteis
    {
        private static readonly (int Mes, int Dia, int Desde)[] Fixos =
        [
            (1, 1, 0), (4, 21, 0), (5, 1, 0), (9, 7, 0), (10, 12, 0),
            (11, 2, 0), (11, 15, 0), (11, 20, 2024), (12, 25, 0),
        ];

        /// <summary>Em dias a partir do domingo de Páscoa: Carnaval, Sexta-feira Santa e Corpus Christi.</summary>
        private static readonly int[] Moveis = [-48, -47, -2, 60];

        public static bool EhFeriado(DateOnly data)
        {
            if (Fixos.Any(f => f.Mes == data.Month && f.Dia == data.Day && data.Year >= f.Desde))
                return true;
            var domingo = Pascoa(data.Year);
            return Moveis.Any(dias => domingo.AddDays(dias) == data);
        }

        public static bool EhDiaUtil(DateOnly data) =>
            data.DayOfWeek is not (DayOfWeek.Saturday or DayOfWeek.Sunday) && !EhFeriado(data);

        /// <summary>A própria data, se for dia útil, ou o próximo dia útil.</summary>
        public static DateOnly ProximoDiaUtil(DateOnly data)
        {
            while (!EhDiaUtil(data))
                data = data.AddDays(1);
            return data;
        }

        /// <summary>Domingo de Páscoa pelo algoritmo de Meeus.</summary>
        public static DateOnly Pascoa(int ano)
        {
            var a = ano % 19;
            var b = ano / 100;
            var c = ano % 100;
            var d = b / 4;
            var e = b % 4;
            var f = (b + 8) / 25;
            var g = (b - f + 1) / 3;
            var h = (19 * a + b - d - g + 15) % 30;
            var i = c / 4;
            var k = c % 4;
            var l = (32 + 2 * e + 2 * i - h - k) % 7;
            var m = (a + 11 * h + 22 * l) / 451;
            var mes = (h + l - 7 * m + 114) / 31;
            var dia = (h + l - 7 * m + 114) % 31 + 1;
            return new DateOnly(ano, mes, dia);
        }
    }
}
