using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Domain.Models
{
    /// <summary>
    /// Quanto a conta quer juntar para um objetivo. O site soma a sobra de cada mês,
    /// calculada pelas transações, ao que a pessoa já tinha guardado.
    /// </summary>
    public class Meta
    {
        public const int TamanhoMaximoNome = 60;
        public const decimal ValorMaximo = 999_999_999.99m;

        public int Id { get; private set; }

        public int UsuarioId { get; private set; }

        public string Nome { get; private set; } = null!;

        public decimal Valor { get; private set; }

        /// <summary>O que já estava guardado antes. Não inclui a sobra dos meses.</summary>
        public decimal Guardado { get; private set; }

        /// <summary>Primeiro dia do mês em que a sobra começa a contar para a meta.</summary>
        public DateOnly Desde { get; private set; }

        /// <summary>A sobra enche primeiro a meta de menor ordem.</summary>
        public int Ordem { get; private set; }

        /// <summary>Primeiro dia do mês limite; nulo quando não tem prazo.</summary>
        public DateOnly? Prazo { get; private set; }

        protected Meta() { }

        public Meta(int usuarioId, string nome, decimal valor, DateOnly? prazo, DateOnly hoje)
        {
            UsuarioId = usuarioId;
            Desde = PrimeiroDia(hoje);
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

        /// <summary>Quanto a pessoa já tinha guardado antes de a sobra dos meses começar a somar.</summary>
        public void InformarGuardado(decimal valor)
        {
            valor = EmCentavos(valor);
            DomainExceptionValidation.When(valor < 0, "O valor já guardado não pode ser negativo.");
            DomainExceptionValidation.When(valor > ValorMaximo, "O valor já guardado é alto demais.");

            Guardado = valor;
        }

        public void DefinirOrdem(int ordem) => Ordem = ordem;

        // O banco guarda centavos. Arredondar antes impede que 0,001 passe como valor maior que zero.
        private static decimal EmCentavos(decimal valor) => Math.Round(valor, 2, MidpointRounding.AwayFromZero);

        private static DateOnly PrimeiroDia(DateOnly data) => new(data.Year, data.Month, 1);
    }
}
