using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Domain.Models
{
    /// <summary>
    /// Quanto a conta quer juntar para um objetivo. O valor guardado é informado pela pessoa
    /// e não tem ligação com as transações.
    /// </summary>
    public class Meta
    {
        public const int TamanhoMaximoNome = 60;
        public const decimal ValorMaximo = 999_999_999.99m;

        public int Id { get; private set; }

        public int UsuarioId { get; private set; }

        public string Nome { get; private set; } = null!;

        public decimal Valor { get; private set; }

        public decimal Guardado { get; private set; }

        /// <summary>Primeiro dia do mês limite; nulo quando não tem prazo.</summary>
        public DateOnly? Prazo { get; private set; }

        protected Meta() { }

        public Meta(int usuarioId, string nome, decimal valor, DateOnly? prazo, DateOnly hoje)
        {
            UsuarioId = usuarioId;
            Alterar(nome, valor, prazo, hoje);
        }

        public void Alterar(string nome, decimal valor, DateOnly? prazo, DateOnly hoje)
        {
            nome = nome?.Trim() ?? string.Empty;
            valor = EmCentavos(valor);
            DateOnly? mes = prazo is { } data ? PrimeiroDia(data) : null;

            DomainExceptionValidation.When(nome.Length == 0, "Informe o nome da meta.");
            DomainExceptionValidation.When(nome.Length > TamanhoMaximoNome,
                $"O nome da meta pode ter até {TamanhoMaximoNome} caracteres.");
            DomainExceptionValidation.When(valor <= 0, "O valor da meta deve ser maior que zero.");
            DomainExceptionValidation.When(valor > ValorMaximo, "O valor da meta é alto demais.");
            // Uma meta com o prazo vencido ainda pode mudar de nome ou de valor.
            DomainExceptionValidation.When(mes != Prazo && mes < PrimeiroDia(hoje),
                "O mês limite não pode estar no passado.");

            Nome = nome;
            Valor = valor;
            Prazo = mes;
        }

        public void Guardar(decimal valor)
        {
            valor = ValidarMovimento(valor);
            DomainExceptionValidation.When(valor > ValorMaximo - Guardado, "O total guardado ficaria alto demais.");

            Guardado += valor;
        }

        public void Retirar(decimal valor)
        {
            valor = ValidarMovimento(valor);
            DomainExceptionValidation.When(valor > Guardado, "Não dá para retirar mais do que há guardado na meta.");

            Guardado -= valor;
        }

        private static decimal ValidarMovimento(decimal valor)
        {
            valor = EmCentavos(valor);
            DomainExceptionValidation.When(valor <= 0, "O valor deve ser maior que zero.");
            return valor;
        }

        // O banco guarda centavos. Arredondar antes impede que 0,001 passe como valor maior que zero.
        private static decimal EmCentavos(decimal valor) => Math.Round(valor, 2, MidpointRounding.AwayFromZero);

        private static DateOnly PrimeiroDia(DateOnly data) => new(data.Year, data.Month, 1);
    }
}
