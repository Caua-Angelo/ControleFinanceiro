using ControleFinanceiro.API.Workers;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Unit.Services;

public class FilaRecuperacaoSenhaTests
{
    private sealed class ServicoFalso : IRecuperacaoSenhaService
    {
        public List<string> Recebidos { get; } = new();
        public TaskCompletionSource Dois { get; } = new(TaskCreationOptions.RunContinuationsAsynchronously);

        public Task SolicitarAsync(string email, CancellationToken cancellationToken = default)
        {
            lock (Recebidos)
            {
                Recebidos.Add(email);
                if (Recebidos.Count == 2) Dois.TrySetResult();
            }
            if (email == "explode@exemplo.com")
                throw new InvalidOperationException("falha");
            return Task.CompletedTask;
        }

        public Task RedefinirAsync(string token, string novaSenha) => Task.CompletedTask;
    }

    [Fact]
    public async Task Processador_EntregaPedidosAoServico_EContinuaDepoisDeUmaFalha()
    {
        var servico = new ServicoFalso();
        var provider = new ServiceCollection()
            .AddScoped<IRecuperacaoSenhaService>(_ => servico)
            .BuildServiceProvider();
        var fila = new FilaRecuperacaoSenha();
        var logger = new ListaLogger<ProcessadorRecuperacaoSenha>();
        var processador = new ProcessadorRecuperacaoSenha(fila, provider.GetRequiredService<IServiceScopeFactory>(), logger);

        await processador.StartAsync(CancellationToken.None);
        fila.Enfileirar("explode@exemplo.com").Should().BeTrue();
        fila.Enfileirar("fulano@exemplo.com").Should().BeTrue();

        await servico.Dois.Task.WaitAsync(TimeSpan.FromSeconds(5));
        await processador.StopAsync(CancellationToken.None);

        servico.Recebidos.Should().Equal("explode@exemplo.com", "fulano@exemplo.com");
        logger.Tudo.Should().Contain("Falha ao processar").And.NotContain("explode@exemplo.com");
    }
}
