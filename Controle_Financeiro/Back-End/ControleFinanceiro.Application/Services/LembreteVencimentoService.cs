using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using Microsoft.Extensions.Logging;

namespace ControleFinanceiro.Application.Services
{
    /// <summary>
    /// E-mail alguns dias antes de pagar cada fatura com algo em aberto. As faturas do mesmo dia vão juntas,
    /// e cada fatura tem no máximo um lembrete, mesmo que receba compras depois.
    /// </summary>
    public class LembreteVencimentoService : ILembreteVencimentoService
    {
        public const string MensagemLinkInvalido = ControleFinanceiro.Application.DTO.Usuario.LembreteVencimentoMensagens.LinkInvalido;

        private readonly ILembreteVencimentoRepository _lembretes;
        private readonly IUsuarioRepository _usuarios;
        private readonly IRecorrenciaService _recorrencias;
        private readonly IEmailSender _email;
        private readonly TimeProvider _relogio;
        private readonly LembreteVencimentoOpcoes _opcoes;
        private readonly ILogger<LembreteVencimentoService> _logger;

        public LembreteVencimentoService(
            ILembreteVencimentoRepository lembretes,
            IUsuarioRepository usuarios,
            IRecorrenciaService recorrencias,
            IEmailSender email,
            TimeProvider relogio,
            LembreteVencimentoOpcoes opcoes,
            ILogger<LembreteVencimentoService> logger)
        {
            _lembretes = lembretes;
            _usuarios = usuarios;
            _recorrencias = recorrencias;
            _email = email;
            _relogio = relogio;
            _opcoes = opcoes;
            _logger = logger;
        }

        public async Task<int> EnviarAsync(CancellationToken cancellationToken = default)
        {
            var hoje = _relogio.HojeEmBrasilia();
            // Meia-noite de Brasília, em UTC.
            var inicioDoDia = hoje.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc).AddHours(3);
            var restantes = _opcoes.TetoDiario - await _lembretes.ContarEmailsDesdeAsync(inicioDoDia, cancellationToken);
            var enviados = 0;
            if (restantes <= 0)
                return 0;

            foreach (var conta in await _lembretes.ListarContasAsync(cancellationToken))
            {
                cancellationToken.ThrowIfCancellationRequested();
                try
                {
                    foreach (var grupo in await FaturasParaLembrarAsync(conta.Id, hoje, cancellationToken))
                    {
                        if (restantes <= 0)
                        {
                            _logger.LogWarning("Teto diário de lembretes atingido; o resto fica para amanhã.");
                            return enviados;
                        }
                        if (await EnviarGrupoAsync(conta, grupo.Key, grupo.ToList(), cancellationToken))
                        {
                            enviados++;
                            restantes--;
                        }
                    }
                }
                catch (Exception ex) when (ex is not OperationCanceledException)
                {
                    // O problema de uma conta não impede as outras.
                    _logger.LogError("Falha ao preparar os lembretes da conta {Conta}: {Erro}", conta.Id, ex.GetType().Name);
                }
            }

            return enviados;
        }

        private async Task<List<IGrouping<DateOnly, FaturaCalculada>>> FaturasParaLembrarAsync(int usuarioId, DateOnly hoje, CancellationToken cancellationToken)
        {
            // As repetições vencidas entram antes, como ao abrir o site.
            await _recorrencias.LancarVencidasAsync(usuarioId);

            var mes = new DateOnly(hoje.Year, hoje.Month, 1);
            // A fatura do mês anterior pode se pagar neste, depois de um fim de semana ou feriado.
            var meses = new[] { mes.AddMonths(-1), mes, mes.AddMonths(1) };
            var dados = await _lembretes.CarregarFaturasAsync(usuarioId, meses[0], meses[^1], cancellationToken);
            var jaLembradas = await _lembretes.JaLembradasAsync(usuarioId, cancellationToken);

            return meses
                .SelectMany(m => CalculoFatura.FaturasDoMes(dados.Cartoes, dados.Compras, dados.Parcelas, dados.Pagamentos, m))
                .Where(f => f.Falta > 0
                    && f.Pagamento >= hoje
                    && f.Pagamento.AddDays(-_opcoes.DiasAntes) <= hoje
                    && !jaLembradas.Contains((f.CartaoId, f.Mes)))
                .OrderBy(f => f.Pagamento)
                .ThenBy(f => f.CartaoNome, StringComparer.CurrentCultureIgnoreCase)
                .GroupBy(f => f.Pagamento)
                .ToList();
        }

        private async Task<bool> EnviarGrupoAsync(ContaDoLembrete conta, DateOnly pagamento, List<FaturaCalculada> faturas, CancellationToken cancellationToken)
        {
            var agora = _relogio.GetUtcNow().UtcDateTime;
            var marcas = faturas.Select(f => new LembreteEnviado(conta.Id, f.CartaoId, f.Mes, agora)).ToList();
            if (!await _lembretes.ReservarAsync(marcas, cancellationToken))
                return false;

            var site = _opcoes.FrontendBaseUrl.TrimEnd('/');
            var lembrete = new LembreteDeVencimento(
                pagamento,
                faturas.Select(f => new FaturaDoLembrete(f.CartaoNome, f.Falta)).ToList(),
                $"{site}/?aba=cartoes&fatura={faturas[0].Mes:yyyy-MM}",
                $"{site}/desligar-lembrete#token={Uri.EscapeDataString(CodigoDesligarLembrete.Gerar(conta.Id, _opcoes.ChaveDoLink))}",
                conta.Moeda);

            try
            {
                await _email.EnviarLembreteVencimentoAsync(conta.Email, conta.Nome, lembrete, cancellationToken);
                return true;
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                // Sem a marca, o lembrete sai numa próxima conferência, até o dia de pagar.
                await _lembretes.LiberarAsync(marcas);
                _logger.LogError("Falha ao enviar o lembrete da conta {Conta}: {Erro}", conta.Id, ex.GetType().Name);
                return false;
            }
        }

        public async Task DesligarPeloLinkAsync(string? codigo)
        {
            var id = CodigoDesligarLembrete.Ler(codigo, _opcoes.ChaveDoLink);
            DomainExceptionValidation.When(id is null, MensagemLinkInvalido);

            var usuario = await _usuarios.GetByIdTrackedAsync(id!.Value);
            DomainExceptionValidation.When(usuario is null, MensagemLinkInvalido);

            usuario!.DefinirLembreteVencimento(false);
            await _usuarios.SaveAsync();
        }
    }
}
