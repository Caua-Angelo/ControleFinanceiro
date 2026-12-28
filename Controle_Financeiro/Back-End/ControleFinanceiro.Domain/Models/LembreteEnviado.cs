namespace ControleFinanceiro.Domain.Models
{
    /// <summary>
    /// Marca a fatura que já teve o lembrete de vencimento enviado, para ele nunca sair duas vezes.
    /// É gravada antes do envio e apagada se o envio falhar.
    /// </summary>
    public class LembreteEnviado
    {
        public int Id { get; private set; }

        public int UsuarioId { get; private set; }

        public int CartaoId { get; private set; }

        /// <summary>Primeiro dia do mês da fatura.</summary>
        public DateOnly Mes { get; private set; }

        /// <summary>Hora do envio, em UTC. As faturas do mesmo e-mail têm a mesma hora.</summary>
        public DateTime EnviadoEm { get; private set; }

        protected LembreteEnviado() { }

        public LembreteEnviado(int usuarioId, int cartaoId, DateOnly mes, DateTime enviadoEm)
        {
            UsuarioId = usuarioId;
            CartaoId = cartaoId;
            Mes = new DateOnly(mes.Year, mes.Month, 1);
            EnviadoEm = DateTime.SpecifyKind(enviadoEm, DateTimeKind.Utc);
        }
    }
}
