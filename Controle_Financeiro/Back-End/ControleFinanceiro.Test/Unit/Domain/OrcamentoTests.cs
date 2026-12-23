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
    public void AlterarValor_Invalido_RecusaEMantemOAnterior(string valor, string mensagem)
    {
        var orcamento = new Orcamento(7, Categoria(), 800m);

        var acao = () => orcamento.AlterarValor(decimal.Parse(valor, System.Globalization.CultureInfo.InvariantCulture));

        acao.Should().Throw<DomainExceptionValidation>().WithMessage(mensagem);
        orcamento.Valor.Should().Be(800m);
    }
}
