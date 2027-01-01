using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Test.Support;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Services;

public class LimiteDeContatoTests
{
    [Fact]
    public void Contar_PadraoDe50PorDia_RecomecaNoDiaSeguinte()
    {
        var relogio = new RelogioFixo(new DateTimeOffset(2027, 1, 1, 12, 0, 0, TimeSpan.Zero));
        var limite = new LimiteDeContato(new ContatoOpcoes(), relogio);

        for (var i = 0; i < 50; i++)
            limite.Contar().Should().BeTrue();
        limite.Contar().Should().BeFalse();

        relogio.Avancar(TimeSpan.FromDays(1));
        limite.Contar().Should().BeTrue();
    }
}
