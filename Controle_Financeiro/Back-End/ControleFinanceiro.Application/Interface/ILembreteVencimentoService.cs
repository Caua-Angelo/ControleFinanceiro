namespace ControleFinanceiro.Application.Interfaces
{
    public interface ILembreteVencimentoService
    {
        /// <summary>Manda os lembretes do dia que faltam. Devolve quantos e-mails saíram.</summary>
        Task<int> EnviarAsync(CancellationToken cancellationToken = default);

        /// <summary>Desliga o lembrete pelo link do e-mail, sem login.</summary>
        Task DesligarPeloLinkAsync(string? codigo);
    }
}
