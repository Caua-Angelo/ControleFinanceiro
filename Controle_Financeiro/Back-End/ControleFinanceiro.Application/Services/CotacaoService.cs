using System.Collections.Concurrent;
using ControleFinanceiro.Application.DTO.Cotacao;
using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Domain.Interfaces;
using Microsoft.Extensions.Logging;

namespace ControleFinanceiro.Application.Services
{
    /// <summary>
    /// Guarda os preços na memória, com a mesma busca servindo todas as contas. Assim, o total de consultas
    /// não depende de quantas pessoas usam o site e cabe no plano grátis.
    /// </summary>
    public class CotacaoService : ICotacaoService
    {
        private static readonly TimeSpan Brasilia = TimeSpan.FromHours(-3);
        private static readonly TimeSpan Abertura = new(10, 0, 0);
        // A B3 fecha às 18h; a folga pega o preço final do dia.
        private static readonly TimeSpan Fechamento = new(18, 30, 0);
        private static readonly TimeSpan ValidadeNoPregao = TimeSpan.FromMinutes(30);
        private static readonly TimeSpan EsperaDepoisDaFalha = TimeSpan.FromMinutes(5);

        private readonly IFonteDeCotacoes _fonte;
        private readonly TimeProvider _relogio;
        private readonly ILogger<CotacaoService> _logger;

        private readonly SemaphoreSlim _umaBuscaPorVez = new(1, 1);
        private readonly ConcurrentDictionary<string, byte[]?> _logos = new();
        private Guardado _guardado = new(new CotacoesDTO(), DateTimeOffset.MinValue);

        private sealed record Guardado(CotacoesDTO Cotacoes, DateTimeOffset ValeAte);

        public CotacaoService(IFonteDeCotacoes fonte, TimeProvider relogio, ILogger<CotacaoService> logger)
        {
            _fonte = fonte;
            _relogio = relogio;
            _logger = logger;
        }

        /// <summary>No pregão, 30 minutos. Fora dele, até a próxima abertura, porque o preço não muda.</summary>
        public static DateTimeOffset ValidadeDe(DateTimeOffset buscadoEm)
        {
            var local = buscadoEm.ToOffset(Brasilia);
            if (EhDiaUtil(local) && local.TimeOfDay >= Abertura && local.TimeOfDay < Fechamento)
                return buscadoEm + ValidadeNoPregao;

            var abertura = new DateTimeOffset(local.Date + Abertura, Brasilia);
            while (abertura <= buscadoEm || !EhDiaUtil(abertura))
                abertura = abertura.AddDays(1);
            return abertura;
        }

        private static bool EhDiaUtil(DateTimeOffset dia) => dia.DayOfWeek is not (DayOfWeek.Saturday or DayOfWeek.Sunday);

        public async Task<CotacoesDTO> ListarAsync()
        {
            if (_relogio.GetUtcNow() < _guardado.ValeAte)
                return _guardado.Cotacoes;

            await _umaBuscaPorVez.WaitAsync();
            try
            {
                var agora = _relogio.GetUtcNow();
                // Quem esperou a busca de outra pessoa usa o resultado dela.
                if (agora < _guardado.ValeAte)
                    return _guardado.Cotacoes;

                try
                {
                    // Sem o cancelamento de quem pediu: a resposta serve a todos.
                    var ativos = await _fonte.BuscarAsync(CancellationToken.None);
                    _guardado = new Guardado(
                        new CotacoesDTO
                        {
                            BuscadosEm = agora,
                            Precos = ativos.ToDictionary(a => a.Codigo, a => a.Preco),
                            SemLogo = [.. ativos.Where(a => !a.TemLogo).Select(a => a.Codigo)],
                        },
                        ValidadeDe(agora));
                }
                catch (Exception erro)
                {
                    _logger.LogWarning(erro, "Não foi possível buscar os preços dos ativos.");
                    _guardado = _guardado with { ValeAte = agora + EsperaDepoisDaFalha };
                }

                return _guardado.Cotacoes;
            }
            finally
            {
                _umaBuscaPorVez.Release();
            }
        }

        public async Task<byte[]?> ObterLogoAsync(string codigo)
        {
            if (_logos.TryGetValue(codigo, out var guardado))
                return guardado;

            // Só códigos da lista: a rota é aberta e não pode servir para buscar qualquer endereço.
            var cotacoes = await ListarAsync();
            if (!cotacoes.Precos.ContainsKey(codigo) || cotacoes.SemLogo.Contains(codigo))
                return null;

            try
            {
                return _logos[codigo] = await _fonte.BuscarLogoAsync(codigo, CancellationToken.None);
            }
            catch (Exception erro)
            {
                _logger.LogWarning(erro, "Não foi possível buscar o logo de um ativo.");
                return null;
            }
        }
    }
}
