using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Domain;

public class RecorrenciaTests
{
    private static readonly DateOnly Hoje = new(2026, 12, 23);

    private readonly Usuario _usuario = new("Conta Teste", new DateOnly(2000, 1, 1), "conta@teste.com", "hash");
    private readonly Categoria _moradia = new("Moradia", FinalidadeCategoria.Despesa);

    private Recorrencia Aluguel(DateOnly primeira, DateOnly? mesFinal = null, DateOnly? hoje = null) =>
        new("Aluguel", 1800m, TipoTransacao.Despesa, _moradia, _usuario, primeira, hoje ?? Hoje, mesFinal);

    [Fact]
    public void LancarVencidas_ComecoNoPassado_CriaCadaMesNaSuaData()
    {
        var aluguel = Aluguel(new DateOnly(2026, 10, 10));

        var criadas = aluguel.LancarVencidas(Hoje);

        criadas.Select(t => t.Data).Should().Equal(new DateOnly(2026, 10, 10), new DateOnly(2026, 11, 10), new DateOnly(2026, 12, 10));
        criadas.Should().OnlyContain(t => t.Descricao == "Aluguel" && t.Valor == 1800m && t.Recorrencia == aluguel);
        aluguel.ProximaData.Should().Be(new DateOnly(2027, 1, 10));
        aluguel.LancarVencidas(Hoje).Should().BeEmpty("cada mês só é lançado uma vez");
    }

    [Fact]
    public void LancarVencidas_ComecoNoFuturo_NaoCriaNada()
    {
        var aluguel = Aluguel(new DateOnly(2027, 1, 5));

        aluguel.LancarVencidas(Hoje).Should().BeEmpty();
        aluguel.ProximaData.Should().Be(new DateOnly(2027, 1, 5));
    }

    [Theory]
    [InlineData(29)]
    [InlineData(30)]
    [InlineData(31)]
    public void LancarVencidas_FimDoMes_UsaOUltimoDiaEVoltaAoDiaOriginal(int dia)
    {
        var aluguel = Aluguel(new DateOnly(2026, 1, dia), hoje: new DateOnly(2026, 4, 1));

        aluguel.LancarVencidas(new DateOnly(2026, 4, 1)).Select(t => t.Data)
            .Should().Equal(new DateOnly(2026, 1, dia), new DateOnly(2026, 2, 28), new DateOnly(2026, 3, dia));
    }

    [Fact]
    public void LancarVencidas_MesFinal_LancaOUltimoEEncerra()
    {
        var aluguel = Aluguel(new DateOnly(2026, 10, 10), new DateOnly(2026, 11, 30));

        aluguel.LancarVencidas(Hoje).Select(t => t.Data.Month).Should().Equal(10, 11);
        aluguel.Encerrada.Should().BeTrue();
        aluguel.MesFinal.Should().Be(new DateOnly(2026, 11, 1));
    }

    [Fact]
    public void Retomar_NaoLancaOsMesesPausados()
    {
        var aluguel = Aluguel(new DateOnly(2026, 9, 10));
        aluguel.LancarVencidas(new DateOnly(2026, 9, 15));
        aluguel.Pausar();
        aluguel.LancarVencidas(Hoje).Should().BeEmpty();

        aluguel.Retomar(Hoje);

        aluguel.Pausada.Should().BeFalse();
        aluguel.ProximaData.Should().Be(new DateOnly(2027, 1, 10));
    }

    [Fact]
    public void Retomar_NoDiaDoVencimento_LancaODia()
    {
        var aluguel = Aluguel(new DateOnly(2026, 12, 23));
        aluguel.Pausar();
        aluguel.Retomar(Hoje);

        aluguel.LancarVencidas(Hoje).Should().ContainSingle().Which.Data.Should().Be(Hoje);
    }

    [Fact]
    public void Atualizar_SoMudaOsProximosESemRepetirOMes()
    {
        var aluguel = Aluguel(new DateOnly(2026, 12, 10));
        var antiga = aluguel.LancarVencidas(Hoje).Single();

        aluguel.Atualizar("Aluguel novo", 1950m, _moradia, null, 28, null, Hoje);

        antiga.Valor.Should().Be(1800m);
        aluguel.ProximaData.Should().Be(new DateOnly(2027, 1, 28), "dezembro já foi lançado");
        aluguel.LancarVencidas(new DateOnly(2026, 12, 31)).Should().BeEmpty();
        aluguel.Valor.Should().Be(1950m);
    }

    [Fact]
    public void Atualizar_ReabrirEncerrada_NaoLancaOsMesesParados()
    {
        var aluguel = Aluguel(new DateOnly(2026, 8, 10), new DateOnly(2026, 9, 1));
        aluguel.LancarVencidas(Hoje).Should().HaveCount(2);

        aluguel.Atualizar("Aluguel", 1800m, _moradia, null, 10, null, Hoje);

        aluguel.Encerrada.Should().BeFalse();
        aluguel.ProximaData.Should().Be(new DateOnly(2027, 1, 10));
    }

    [Theory]
    [InlineData(0)]
    [InlineData(32)]
    public void Atualizar_DiaInvalido_Recusa(int dia)
    {
        var aluguel = Aluguel(Hoje);

        var acao = () => aluguel.Atualizar("Aluguel", 1800m, _moradia, null, dia, null, Hoje);

        acao.Should().Throw<DomainExceptionValidation>().WithMessage("O dia do mês deve estar entre 1 e 31.");
    }

    [Fact]
    public void Criar_LimiteDe12MesesAtras()
    {
        Aluguel(new DateOnly(2025, 12, 23)).LancarVencidas(Hoje).Should().HaveCount(13);

        var antiga = () => Aluguel(new DateOnly(2025, 12, 22));

        antiga.Should().Throw<DomainExceptionValidation>().WithMessage("A primeira data pode ser de, no máximo, 12 meses atrás.");
    }

    [Fact]
    public void Criar_MesFinalAntesDoComeco_Recusa()
    {
        var acao = () => Aluguel(new DateOnly(2026, 12, 10), new DateOnly(2026, 11, 30));

        acao.Should().Throw<DomainExceptionValidation>().WithMessage("O mês final não pode ser antes da primeira data.");
    }

    [Theory]
    [InlineData("Me", 100, TipoTransacao.Despesa, "A descrição deve ter entre 3 e 100 caracteres.")]
    [InlineData("Aluguel", 0, TipoTransacao.Despesa, "O valor da transação deve ser maior que zero.")]
    [InlineData("Aluguel", 100, TipoTransacao.Receita, "Essa categoria não é de receita. Escolha outra.")]
    public void Criar_SegueAsRegrasDaTransacao(string descricao, decimal valor, TipoTransacao tipo, string mensagem)
    {
        var acao = () => new Recorrencia(descricao, valor, tipo, _moradia, _usuario, Hoje, Hoje);

        acao.Should().Throw<DomainExceptionValidation>().WithMessage(mensagem);
    }
}
