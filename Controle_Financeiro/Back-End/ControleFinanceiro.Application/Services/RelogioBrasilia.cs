namespace ControleFinanceiro.Application.Services
{
    internal static class RelogioBrasilia
    {
        // O servidor roda em UTC. Sem isto, o dia viraria às 21h.
        // O Brasil não tem horário de verão desde 2019.
        private static readonly TimeSpan Brasilia = TimeSpan.FromHours(-3);

        public static DateOnly HojeEmBrasilia(this TimeProvider relogio) =>
            DateOnly.FromDateTime(relogio.GetUtcNow().ToOffset(Brasilia).DateTime);
    }
}
