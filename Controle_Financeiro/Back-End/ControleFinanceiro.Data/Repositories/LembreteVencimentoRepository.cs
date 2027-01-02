using ControleFinanceiro.Domain.Interfaces;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infraestructure.Data;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Infra.Data.Repositories
{
    public class LembreteVencimentoRepository : ILembreteVencimentoRepository
    {
        private readonly ApplicationDBContext _context;

        /// <summary>Até quantos meses antes um crédito de fatura é procurado.</summary>
        private const int MesesDeCredito = 24;

        public LembreteVencimentoRepository(ApplicationDBContext context)
        {
            _context = context;
        }

        public Task<List<ContaDoLembrete>> ListarContasAsync(CancellationToken cancellationToken = default) =>
            _context.Usuario
                .AsNoTracking()
                .Where(u => u.LembreteVencimento && u.EmailConfirmadoEm != null && u.BloqueadoEm == null && _context.Cartao.Any(c => c.UsuarioId == u.Id))
                .OrderBy(u => u.Id)
                .Select(u => new ContaDoLembrete(u.Id, u.Nome, u.Email, u.Moeda))
                .ToListAsync(cancellationToken);

        public async Task<DadosDaFatura> CarregarFaturasAsync(int usuarioId, DateOnly primeiroMes, DateOnly ultimoMes, CancellationToken cancellationToken = default)
        {
            var inicio = new DateOnly(primeiroMes.Year, primeiroMes.Month, 1);
            var fim = new DateOnly(ultimoMes.Year, ultimoMes.Month, 1).AddMonths(1);
            // Um estorno maior que a fatura deixa crédito para as seguintes: os meses de antes entram na conta.
            var desdeParcela = inicio.AddMonths(-MesesDeCredito);
            // Uma compra do fim do mês anterior pode cair na fatura dele, depois do fechamento.
            var desdeCompra = desdeParcela.AddMonths(-1);

            var cartoes = await _context.Cartao
                .AsNoTracking()
                .Where(c => c.UsuarioId == usuarioId)
                .OrderBy(c => c.Id)
                .Select(c => new CartaoDaFatura(c.Id, c.Nome, c.DiaFechamento, c.DiaVencimento))
                .ToListAsync(cancellationToken);

            var compras = await _context.Transacao
                .AsNoTracking()
                .Where(t => t.UsuarioId == usuarioId && t.Tipo == TipoTransacao.Despesa && t.CartaoId != null
                    && t.Data >= desdeCompra && t.Data < fim)
                .Select(t => new CompraNoCartao(t.CartaoId!.Value, t.Data, t.Devolucao ? -t.Valor : t.Valor))
                .ToListAsync(cancellationToken);

            var parcelas = await _context.Parcela
                .AsNoTracking()
                .Where(p => p.CompraParcelada.UsuarioId == usuarioId && p.DataVencimento >= desdeParcela && p.DataVencimento < fim)
                .Select(p => new ParcelaNoCartao(p.CompraParcelada.CartaoId, p.DataVencimento, p.Valor, p.Paga))
                .ToListAsync(cancellationToken);

            var pagamentos = await _context.PagamentoFatura
                .AsNoTracking()
                .Where(p => p.UsuarioId == usuarioId && p.Mes >= inicio && p.Mes < fim)
                .Select(p => new PagamentoDaFatura(p.CartaoId, p.Mes, p.Valor))
                .ToListAsync(cancellationToken);

            return new DadosDaFatura(cartoes, compras, parcelas, pagamentos);
        }

        public async Task<HashSet<(int CartaoId, DateOnly Mes)>> JaLembradasAsync(int usuarioId, CancellationToken cancellationToken = default)
        {
            var lembradas = await _context.LembreteEnviado
                .AsNoTracking()
                .Where(l => l.UsuarioId == usuarioId)
                .Select(l => new { l.CartaoId, l.Mes })
                .ToListAsync(cancellationToken);
            return lembradas.Select(l => (l.CartaoId, l.Mes)).ToHashSet();
        }

        public Task<int> ContarEmailsDesdeAsync(DateTime desdeUtc, CancellationToken cancellationToken = default) =>
            _context.LembreteEnviado
                .Where(l => l.EnviadoEm >= desdeUtc)
                .Select(l => new { l.UsuarioId, l.EnviadoEm })
                .Distinct()
                .CountAsync(cancellationToken);

        public async Task<bool> ReservarAsync(IReadOnlyList<LembreteEnviado> lembretes, CancellationToken cancellationToken = default)
        {
            _context.LembreteEnviado.AddRange(lembretes);
            try
            {
                await _context.SaveChangesAsync(cancellationToken);
                return true;
            }
            catch (DbUpdateException)
            {
                // O índice único barrou: outra cópia da API já reservou este lembrete.
                foreach (var lembrete in lembretes)
                    _context.Entry(lembrete).State = EntityState.Detached;
                return false;
            }
        }

        public async Task LiberarAsync(IReadOnlyList<LembreteEnviado> lembretes)
        {
            _context.LembreteEnviado.RemoveRange(lembretes);
            await _context.SaveChangesAsync();
        }
    }
}
