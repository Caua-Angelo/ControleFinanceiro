using ControleFinanceiro.Domain.Models;

namespace ControleFinanceiro.Domain.Interfaces
{
    public interface ILembreteVencimentoRepository
    {
        /// <summary>Contas com o lembrete ligado, e-mail confirmado e algum cartão.</summary>
        Task<List<ContaDoLembrete>> ListarContasAsync(CancellationToken cancellationToken = default);

        /// <summary>Compras, parcelas e pagamentos das faturas de <paramref name="primeiroMes"/> a <paramref name="ultimoMes"/>.</summary>
        Task<DadosDaFatura> CarregarFaturasAsync(int usuarioId, DateOnly primeiroMes, DateOnly ultimoMes, CancellationToken cancellationToken = default);

        /// <summary>Pares (cartão, primeiro dia do mês) que já tiveram lembrete.</summary>
        Task<HashSet<(int CartaoId, DateOnly Mes)>> JaLembradasAsync(int usuarioId, CancellationToken cancellationToken = default);

        /// <summary>Quantos e-mails de lembrete saíram desde a hora dada, em UTC.</summary>
        Task<int> ContarEmailsDesdeAsync(DateTime desdeUtc, CancellationToken cancellationToken = default);

        /// <summary>Grava as marcas antes do envio. Falso se outra cópia da API já marcou alguma delas.</summary>
        Task<bool> ReservarAsync(IReadOnlyList<LembreteEnviado> lembretes, CancellationToken cancellationToken = default);

        /// <summary>Apaga as marcas de um envio que falhou, para ele sair na próxima conferência.</summary>
        Task LiberarAsync(IReadOnlyList<LembreteEnviado> lembretes);
    }
}
