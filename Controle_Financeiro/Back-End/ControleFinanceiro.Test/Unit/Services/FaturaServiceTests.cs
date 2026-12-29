using System.Text.Json;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Test.Support;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Services;

/// <summary>A conta da fatura da API, que o lembrete usa, conferida com os mesmos exemplos do site.</summary>
public class FaturaServiceTests
{
    private sealed record Arquivo(List<CartaoJson> Cartoes, List<Exemplo> Exemplos);
    private sealed record CartaoJson(int Id, string Nome, int DiaFechamento, int DiaVencimento);
    private sealed record CompraJson(int CartaoId, DateOnly Data, decimal Valor, bool Devolucao = false);
    private sealed record ParcelaJson(int CartaoId, DateOnly Vencimento, decimal Valor, bool Paga);
    private sealed record PagamentoJson(int CartaoId, string Mes, decimal Valor);
    private sealed record FaturaJson(int CartaoId, decimal Total, decimal Falta, bool Paga, DateOnly Pagamento);
    private sealed record Exemplo(string Nome, List<CompraJson> Compras, List<ParcelaJson> Parcelas, List<PagamentoJson> Pagamentos, string Mes, List<FaturaJson> Faturas);

    private static readonly Arquivo Exemplos = JsonSerializer.Deserialize<Arquivo>(
        ArquivosDaSolucao.Ler("..", "Front-End", "Controle_Financeiro", "src", "Utils", "exemplosDeFatura.json"),
        new JsonSerializerOptions(JsonSerializerDefaults.Web))!;

    private static DateOnly Mes(string mes) => DateOnly.ParseExact(mes + "-01", "yyyy-MM-dd");

    public static TheoryData<string> NomesDosExemplos => new(Exemplos.Exemplos.Select(e => e.Nome));

    [Theory]
    [MemberData(nameof(NomesDosExemplos))]
    public void FaturasDoMes_DaOMesmoResultadoQueOSite(string nome)
    {
        var exemplo = Exemplos.Exemplos.Single(e => e.Nome == nome);

        var faturas = CalculoFatura.FaturasDoMes(
            Exemplos.Cartoes.Select(c => new CartaoDaFatura(c.Id, c.Nome, c.DiaFechamento, c.DiaVencimento)),
            // A devolução chega da consulta ao banco com valor negativo.
            exemplo.Compras.Select(c => new CompraNoCartao(c.CartaoId, c.Data, c.Devolucao ? -c.Valor : c.Valor)),
            exemplo.Parcelas.Select(p => new ParcelaNoCartao(p.CartaoId, p.Vencimento, p.Valor, p.Paga)),
            exemplo.Pagamentos.Select(p => new PagamentoDaFatura(p.CartaoId, Mes(p.Mes), p.Valor)),
            Mes(exemplo.Mes));

        faturas.Select(f => (f.CartaoId, f.Total, f.Falta, f.Paga, f.Pagamento)).Should().Equal(
            exemplo.Faturas.Select(f => (f.CartaoId, f.Total, f.Falta, f.Paga, f.Pagamento)));
    }

    [Fact]
    public void Exemplos_CobremAsRegrasDoSite()
    {
        Exemplos.Exemplos.Should().HaveCountGreaterThanOrEqualTo(12);
    }

    [Theory]
    [InlineData(2026, 4, 5)]
    [InlineData(2027, 3, 28)]
    [InlineData(2028, 4, 16)]
    public void Pascoa_PeloAlgoritmoDeMeeus(int ano, int mes, int dia)
    {
        DiasUteis.Pascoa(ano).Should().Be(new DateOnly(ano, mes, dia));
    }

    [Theory]
    [InlineData("2027-01-08", "2027-01-08")] // sexta
    [InlineData("2027-01-09", "2027-01-11")] // sábado
    [InlineData("2027-02-08", "2027-02-10")] // Carnaval
    [InlineData("2027-03-26", "2027-03-29")] // Sexta-feira Santa
    [InlineData("2027-05-27", "2027-05-28")] // Corpus Christi
    [InlineData("2026-12-25", "2026-12-28")] // Natal na sexta
    [InlineData("2023-11-20", "2023-11-20")] // Consciência Negra só a partir de 2024
    [InlineData("2024-11-20", "2024-11-21")]
    public void ProximoDiaUtil_PulaFimDeSemanaEFeriado(string data, string esperado)
    {
        DiasUteis.ProximoDiaUtil(DateOnly.Parse(data)).Should().Be(DateOnly.Parse(esperado));
    }

    [Theory]
    [InlineData("2027-01-03", 3, "2027-01-01")]
    [InlineData("2027-01-04", 3, "2027-02-01")]
    [InlineData("2027-12-31", 25, "2028-01-01")]
    [InlineData("2027-01-31", 31, "2027-01-01")]
    public void MesDaCompra_DepoisDoFechamentoVaiParaOMesSeguinte(string data, int fechamento, string esperado)
    {
        CalculoFatura.MesDaCompra(DateOnly.Parse(data), fechamento).Should().Be(DateOnly.Parse(esperado));
    }
}
