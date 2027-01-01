using ControleFinanceiro.API.Workers;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.Extensions.DependencyInjection;

namespace ControleFinanceiro.Test.Unit.Services;

public class FilaEmailTests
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

        public Task<ResultadoEnvioSenha> EnviarParaContaAsync(int usuarioId, CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task RedefinirAsync(string token, string novaSenha) => Task.CompletedTask;
    }

    private sealed class ConfirmacaoFalsa : IConfirmacaoEmailService
    {
        public Task<ResultadoEnvioConfirmacao> SolicitarTrocaAsync(
            int usuarioId, string novoEmail, string senha, CancellationToken cancellationToken = default) => throw new NotSupportedException();

        public List<string> Cadastros { get; } = new();

        public Task ProcessarCadastroAsync(string email, CancellationToken cancellationToken = default)
        {
            Cadastros.Add(email);
            return Task.CompletedTask;
        }

        public Task<ResultadoEnvioConfirmacao> EnviarAsync(int usuarioId, CancellationToken cancellationToken = default) =>
            throw new NotSupportedException();

        public Task ConfirmarAsync(string token) => throw new NotSupportedException();
    }

    [Fact]
    public async Task Processador_EntregaPedidosAoServico_EContinuaDepoisDeUmaFalha()
    {
        var servico = new ServicoFalso();
        var confirmacao = new ConfirmacaoFalsa();
        var provider = new ServiceCollection()
            .AddScoped<IConfirmacaoEmailService>(_ => confirmacao)
            .AddScoped<IRecuperacaoSenhaService>(_ => servico)
            .BuildServiceProvider();
        var fila = new FilaEmail();
        var logger = new ListaLogger<ProcessadorEmail>();
        var processador = new ProcessadorEmail(fila, provider.GetRequiredService<IServiceScopeFactory>(), logger);

        await processador.StartAsync(CancellationToken.None);
        fila.Enfileirar(TipoEmail.RecuperacaoSenha, "explode@exemplo.com").Should().BeTrue();
        fila.Enfileirar(TipoEmail.Cadastro, "nova@exemplo.com").Should().BeTrue();
        fila.Enfileirar(TipoEmail.RecuperacaoSenha, "fulano@exemplo.com").Should().BeTrue();

        await servico.Dois.Task.WaitAsync(TimeSpan.FromSeconds(5));
        await processador.StopAsync(CancellationToken.None);

        servico.Recebidos.Should().Equal("explode@exemplo.com", "fulano@exemplo.com");
        confirmacao.Cadastros.Should().Equal("nova@exemplo.com");
        logger.Tudo.Should().Contain("Falha ao processar").And.NotContain("explode@exemplo.com");
    }
}
