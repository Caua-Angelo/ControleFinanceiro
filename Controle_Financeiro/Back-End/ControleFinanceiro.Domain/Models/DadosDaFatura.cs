namespace ControleFinanceiro.Domain.Models
{
    public record CartaoDaFatura(int Id, string Nome, int DiaFechamento, int DiaVencimento);

    /// <summary>Despesa à vista no cartão. A devolução (estorno) entra com valor negativo.</summary>
    public record CompraNoCartao(int CartaoId, DateOnly Data, decimal Valor);

    public record ParcelaNoCartao(int CartaoId, DateOnly Vencimento, decimal Valor, bool Paga);

    /// <summary>Pagamento registrado; <see cref="Mes"/> é qualquer dia do mês da fatura.</summary>
    public record PagamentoDaFatura(int CartaoId, DateOnly Mes, decimal Valor);

    /// <summary>Tudo o que entra nas faturas de uma conta, num intervalo de meses.</summary>
    public record DadosDaFatura(
        IReadOnlyList<CartaoDaFatura> Cartoes,
        IReadOnlyList<CompraNoCartao> Compras,
        IReadOnlyList<ParcelaNoCartao> Parcelas,
        IReadOnlyList<PagamentoDaFatura> Pagamentos);

    /// <summary>Conta que recebe o lembrete de vencimento.</summary>
    public record ContaDoLembrete(int Id, string Nome, string Email, string? Moeda = null);
}
