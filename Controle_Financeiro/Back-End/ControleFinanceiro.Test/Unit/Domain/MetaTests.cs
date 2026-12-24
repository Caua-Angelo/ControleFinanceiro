using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using FluentAssertions;
using System.Globalization;

namespace ControleFinanceiro.Test.Unit.Domain;

public class MetaTests
{
    private static readonly DateOnly Hoje = new(2026, 12, 24);

    private static Meta Criar(decimal valor = 2000m, DateOnly? prazo = null) => new(7, "Viagem", valor, prazo, Hoje);

    private static decimal Decimal(string valor) => decimal.Parse(valor, CultureInfo.InvariantCulture);

    [Fact]
    public void Criar_ComecaSemNadaGuardado_EOPrazoViraOPrimeiroDiaDoMes() =>
        new Meta(7, "  Viagem ", 2000.456m, new DateOnly(2027, 6, 18), Hoje).Should().BeEquivalentTo(new
        {
            UsuarioId = 7,
            Nome = "Viagem",
            Valor = 2000.46m,
            Guardado = 0m,
            Prazo = new DateOnly(2027, 6, 1)
        });

    [Theory]
    [InlineData("", "2000", "Informe o nome da meta.")]
    [InlineData("   ", "2000", "Informe o nome da meta.")]
    [InlineData("Viagem", "0", "O valor da meta deve ser maior que zero.")]
    [InlineData("Viagem", "-5", "O valor da meta deve ser maior que zero.")]
    [InlineData("Viagem", "0.004", "O valor da meta deve ser maior que zero.")]
    [InlineData("Viagem", "1000000000", "O valor da meta é alto demais.")]
    public void Alterar_DadoInvalido_RecusaEMantemOAnterior(string nome, string valor, string mensagem)
    {
        var meta = Criar();

        var acao = () => meta.Alterar(nome, Decimal(valor), null, Hoje);

        acao.Should().Throw<DomainExceptionValidation>().WithMessage(mensagem);
        meta.Should().BeEquivalentTo(new { Nome = "Viagem", Valor = 2000m });
    }

    [Fact]
    public void Criar_NomeComMaisDe60Caracteres_Recusa()
    {
        FluentActions.Invoking(() => new Meta(7, new string('a', 60), 10m, null, Hoje)).Should().NotThrow();
        FluentActions.Invoking(() => new Meta(7, new string('a', 61), 10m, null, Hoje))
            .Should().Throw<DomainExceptionValidation>().WithMessage("O nome da meta pode ter até 60 caracteres.");
    }

    [Fact]
    public void Prazo_NoMesAtualPode_NoPassadoNao()
    {
        Criar(prazo: new DateOnly(2026, 12, 1)).Prazo.Should().Be(new DateOnly(2026, 12, 1));

        FluentActions.Invoking(() => Criar(prazo: new DateOnly(2026, 11, 30)))
            .Should().Throw<DomainExceptionValidation>().WithMessage("O mês limite não pode estar no passado.");
    }

    [Fact]
    public void Alterar_ComPrazoJaVencido_MudaONomeSemMexerNoPrazo()
    {
        var prazo = new DateOnly(2026, 12, 1);
        var meta = Criar(prazo: prazo);
        var depois = new DateOnly(2027, 3, 10);

        meta.Alterar("Férias", 2000m, prazo, depois);
        meta.Nome.Should().Be("Férias");

        FluentActions.Invoking(() => meta.Alterar("Férias", 2000m, new DateOnly(2027, 2, 1), depois))
            .Should().Throw<DomainExceptionValidation>();
        meta.Prazo.Should().Be(prazo);
    }

    [Fact]
    public void GuardarERetirar_MudamOTotal_QuePodePassarDoValorDaMeta()
    {
        var meta = Criar(valor: 100m);

        meta.Guardar(150.555m);
        meta.Guardado.Should().Be(150.56m);

        meta.Retirar(150.56m);
        meta.Guardado.Should().Be(0m);
    }

    [Theory]
    [InlineData("0")]
    [InlineData("-10")]
    [InlineData("0.004")]
    public void GuardarERetirar_ValorQueNaoEPositivo_Recusam(string texto)
    {
        var meta = Criar();
        meta.Guardar(100m);

        foreach (var acao in new[] { () => meta.Guardar(Decimal(texto)), () => meta.Retirar(Decimal(texto)) })
            acao.Should().Throw<DomainExceptionValidation>().WithMessage("O valor deve ser maior que zero.");
        meta.Guardado.Should().Be(100m);
    }

    [Fact]
    public void RetirarMaisDoQueHa_OuGuardarAlemDoMaximo_RecusaEMantemOTotal()
    {
        var meta = Criar();
        meta.Guardar(100m);

        FluentActions.Invoking(() => meta.Retirar(100.01m)).Should().Throw<DomainExceptionValidation>()
            .WithMessage("Não dá para retirar mais do que há guardado na meta.");
        FluentActions.Invoking(() => meta.Guardar(Meta.ValorMaximo)).Should().Throw<DomainExceptionValidation>()
            .WithMessage("O total guardado ficaria alto demais.");
        meta.Guardado.Should().Be(100m);
    }
}
