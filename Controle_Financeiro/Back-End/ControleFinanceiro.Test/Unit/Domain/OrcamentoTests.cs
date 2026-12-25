using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Domain;

public class OrcamentoTests
{
    private static Categoria Categoria(FinalidadeCategoria finalidade = FinalidadeCategoria.Despesa) => new("Mercado", finalidade);

    [Fact]
    public void Criar_CategoriaDeDespesa_GuardaOLimiteEmCentavos() =>
        new Orcamento(7, Categoria(), 800.456m).Should().BeEquivalentTo(new { UsuarioId = 7, Valor = 800.46m });

    [Theory]
    [InlineData(FinalidadeCategoria.Receita)]
    [InlineData(FinalidadeCategoria.Investimento)]
    public void Criar_CategoriaQueNaoEDespesa_Recusa(FinalidadeCategoria finalidade)
    {
        var acao = () => new Orcamento(7, Categoria(finalidade), 800m);

        acao.Should().Throw<DomainExceptionValidation>()
            .WithMessage("A categoria \"Mercado\" não é de despesa e não pode ter limite.");
    }

    [Theory]
    [InlineData("0", "O limite deve ser maior que zero.")]
    [InlineData("-10", "O limite deve ser maior que zero.")]
    [InlineData("0.004", "O limite deve ser maior que zero.")]
    [InlineData("1000000000", "O limite é alto demais.")]
    public void Alterar_ValorInvalido_RecusaEMantemOAnterior(string valor, string mensagem)
    {
        var orcamento = new Orcamento(7, Categoria(), 800m);

        var acao = () => orcamento.Alterar(Numero(valor), null);

        acao.Should().Throw<DomainExceptionValidation>().WithMessage(mensagem);
        orcamento.Valor.Should().Be(800m);
    }

    [Fact]
    public void Criar_SemCategoria_EOLimiteDoTotal() =>
        new Orcamento(7, null, null, 60.456m).Should()
            .BeEquivalentTo(new { UsuarioId = 7, CategoriaId = (int?)null, Valor = (decimal?)null, Percentual = 60.46m });

    [Fact]
    public void Alterar_TrocaReaisPorPercentualEDeVolta()
    {
        var orcamento = new Orcamento(7, Categoria(), 800m);

        orcamento.Alterar(null, 100m);
        orcamento.Should().BeEquivalentTo(new { Valor = (decimal?)null, Percentual = 100m });

        orcamento.Alterar(500m, null);
        orcamento.Should().BeEquivalentTo(new { Valor = 500m, Percentual = (decimal?)null });
    }

    [Theory]
    [InlineData(null, "0", "O limite deve ser maior que zero.")]
    [InlineData(null, "-1", "O limite deve ser maior que zero.")]
    [InlineData(null, "0.004", "O limite deve ser maior que zero.")]
    [InlineData(null, "100.01", "O limite não pode passar de 100% da receita.")]
    [InlineData("800", "10", "Informe o limite em reais ou em % da receita.")]
    [InlineData(null, null, "Informe o limite em reais ou em % da receita.")]
    public void Alterar_PercentualInvalidoOuAmbiguo_RecusaEMantemOAnterior(string? valor, string? percentual, string mensagem)
    {
        var orcamento = new Orcamento(7, Categoria(), null, 25m);

        var acao = () => orcamento.Alterar(Numero(valor), Numero(percentual));

        acao.Should().Throw<DomainExceptionValidation>().WithMessage(mensagem);
        orcamento.Percentual.Should().Be(25m);
    }

    private static decimal? Numero(string? texto) =>
        texto is null ? null : decimal.Parse(texto, System.Globalization.CultureInfo.InvariantCulture);
}
