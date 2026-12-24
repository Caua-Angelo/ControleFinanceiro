using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Validation;
using FluentAssertions;
using Microsoft.Extensions.Configuration;

namespace ControleFinanceiro.Test.Unit.Services;

public class LimitesUsoOpcoesTests
{
    [Fact]
    public void SemConfiguracao_UsaOsValoresDaEspecificacao()
    {
        var limites = new LimitesUsoOpcoes();

        limites.RequisicoesPorMinuto.Should().Be(200);
        limites.GravacoesPorMinuto.Should().Be(60);
        limites.Transacoes.Should().Be(10_000);
        limites.ComprasParceladas.Should().Be(500);
        limites.Categorias.Should().Be(200);
        limites.Cartoes.Should().Be(30);
        limites.Metas.Should().Be(20);
    }

    [Fact]
    public void ComConfiguracao_MudaSoOValorInformado()
    {
        var config = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?> { ["LimitesUso:Cartoes"] = "50" })
            .Build();

        var limites = config.GetSection(LimitesUsoOpcoes.Secao).Get<LimitesUsoOpcoes>()!;

        limites.Cartoes.Should().Be(50);
        limites.Categorias.Should().Be(200);
    }

    [Fact]
    public void NoLimite_RecusaDizendoQualFoiAtingido()
    {
        var limites = new LimitesUsoOpcoes();

        FluentActions.Invoking(() => limites.ConferirTransacoes(9_999)).Should().NotThrow();
        FluentActions.Invoking(() => limites.ConferirTransacoes(10_000)).Should().Throw<OperacaoInvalidaException>()
            .WithMessage("Você chegou ao limite de 10.000 transações. Exclua alguma para criar outra.");
        FluentActions.Invoking(() => limites.ConferirCartoes(30)).Should().Throw<OperacaoInvalidaException>()
            .WithMessage("Você chegou ao limite de 30 cartões. Exclua algum para criar outro.");
    }
}
