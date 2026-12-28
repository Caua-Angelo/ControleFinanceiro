using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Domain.Models
{
    /// <summary>
    /// Quanto a pessoa pagou de uma fatura do cartão, inteira ou uma parte, antes ou depois do vencimento.
    /// Não é uma despesa: as compras da fatura já contam nos gastos do mês.
    /// </summary>
    public class PagamentoFatura
    {
        public const decimal ValorMaximo = 999_999_999.99m;

        /// <summary>Uma compra parcelada vai até 60 meses à frente.</summary>
        public const int AnosAFrente = 6;

        public int Id { get; private set; }

        public int UsuarioId { get; private set; }

        public int CartaoId { get; private set; }

        /// <summary>Primeiro dia do mês da fatura, o mesmo mês em que o site a mostra.</summary>
        public DateOnly Mes { get; private set; }

        public decimal Valor { get; private set; }

        /// <summary>Dia em que a pessoa pagou. Nunca depois de hoje.</summary>
        public DateOnly Data { get; private set; }

        protected PagamentoFatura() { }

        public PagamentoFatura(int usuarioId, int cartaoId, DateOnly mes, decimal valor, DateOnly data, DateOnly hoje)
        {
            valor = Math.Round(valor, 2, MidpointRounding.AwayFromZero);
            var primeiroDia = new DateOnly(mes.Year, mes.Month, 1);

            DomainExceptionValidation.When(valor <= 0, "O valor pago deve ser maior que zero.");
            DomainExceptionValidation.When(valor > ValorMaximo, "O valor pago é alto demais.");
            DomainExceptionValidation.When(data > hoje, "A data do pagamento não pode ser depois de hoje.");
            DomainExceptionValidation.When(data.Year < 2000, "Informe uma data de pagamento válida.");
            DomainExceptionValidation.When(primeiroDia.Year < 2000 || primeiroDia > new DateOnly(hoje.Year + AnosAFrente, hoje.Month, 1),
                "Informe um mês de fatura válido.");

            UsuarioId = usuarioId;
            CartaoId = cartaoId;
            Mes = primeiroDia;
            Valor = valor;
            Data = data;
        }
    }
}
