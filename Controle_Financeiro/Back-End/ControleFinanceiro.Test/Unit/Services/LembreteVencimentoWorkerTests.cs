using ControleFinanceiro.API.Workers;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Unit.Services;

public class LembreteVencimentoWorkerTests
{
    private static LembreteVencimentoWorker Worker(RelogioFixo relogio) => new(
        new ServiceCollection().BuildServiceProvider().GetRequiredService<IServiceScopeFactory>(),
        new LembreteVencimentoOpcoes(),
        relogio,
        new ListaLogger<LembreteVencimentoWorker>());

    [Theory]
    [InlineData(7, 59, false)]
    [InlineData(8, 0, true)]
    [InlineData(20, 59, true)]
    [InlineData(21, 0, false)]
    [InlineData(3, 0, false)]
    public void ConfereSoDas8hAs20hDeBrasilia(int hora, int minuto, bool dentro)
    {
        var agora = new DateTimeOffset(2027, 1, 8, hora, minuto, 0, TimeSpan.FromHours(-3));

        Worker(new RelogioFixo(agora)).DentroDoHorario(agora.ToUniversalTime()).Should().Be(dentro);
    }

    [Fact]
    public async Task ForaDoHorario_NemProcuraOServico()
    {
        // Sem o serviço registrado, uma conferência dentro do horário daria erro no log.
        var relogio = new RelogioFixo(new DateTimeOffset(2027, 1, 8, 23, 0, 0, TimeSpan.FromHours(-3)));
        var logger = new ListaLogger<LembreteVencimentoWorker>();
        var worker = new LembreteVencimentoWorker(
            new ServiceCollection().BuildServiceProvider().GetRequiredService<IServiceScopeFactory>(),
            new LembreteVencimentoOpcoes(), relogio, logger);

        await worker.ConferirAsync(CancellationToken.None);
        logger.Mensagens.Should().BeEmpty();

        relogio.Agora = new DateTimeOffset(2027, 1, 8, 9, 0, 0, TimeSpan.FromHours(-3));
        await worker.ConferirAsync(CancellationToken.None);
        logger.Tudo.Should().Contain("Falha ao conferir os lembretes");
    }
}

public class LembreteVencimentoOpcoesTests
{
    [Theory]
    [InlineData(true, null, true, true)]
    [InlineData(true, "false", true, false)]
    [InlineData(false, null, true, false)]
    [InlineData(false, "true", true, true)]
    [InlineData(true, "true", false, false)]
    [InlineData(true, null, false, false)]
    public void DeveLigar_SoEmProducaoOuPedido_ESempreComSmtp(bool producao, string? configurado, bool temSmtp, bool esperado)
    {
        LembreteVencimentoOpcoes.DeveLigar(producao, configurado, temSmtp).Should().Be(esperado);
    }
}
