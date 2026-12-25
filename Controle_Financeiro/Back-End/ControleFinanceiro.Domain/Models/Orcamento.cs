using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Domain.Models
{
    /// <summary>
    /// Quanto a conta quer gastar por mês em uma categoria de despesa ou, sem categoria, no total.
    /// O limite é em reais ou em % da receita, e vale para todos os meses.
    /// </summary>
    public class Orcamento
    {
        public const decimal ValorMaximo = 999_999_999.99m;
        public const decimal PercentualMaximo = 100m;

        public int Id { get; private set; }

        public int UsuarioId { get; private set; }

        /// <summary>Nula no limite do total de gastos.</summary>
        public int? CategoriaId { get; private set; }

        /// <summary>Limite em reais; nulo quando é em % da receita.</summary>
        public decimal? Valor { get; private set; }

        /// <summary>Limite em % da receita; nulo quando é em reais.</summary>
        public decimal? Percentual { get; private set; }

        protected Orcamento() { }

        public Orcamento(int usuarioId, Categoria? categoria, decimal? valor, decimal? percentual = null)
        {
            DomainExceptionValidation.When(categoria is not null && categoria.Finalidade != FinalidadeCategoria.Despesa,
                $"A categoria \"{categoria?.Descricao}\" não é de despesa e não pode ter limite.");

            UsuarioId = usuarioId;
            CategoriaId = categoria?.Id;
            Alterar(valor, percentual);
        }

        public void Alterar(decimal? valor, decimal? percentual)
        {
            DomainExceptionValidation.When(valor.HasValue == percentual.HasValue,
                "Informe o limite em reais ou em % da receita.");

            // O banco guarda duas casas. Arredondar antes impede que 0,001 vire um limite zerado.
            valor = Arredondar(valor);
            percentual = Arredondar(percentual);

            DomainExceptionValidation.When((valor ?? percentual) <= 0, "O limite deve ser maior que zero.");
            DomainExceptionValidation.When(valor > ValorMaximo, "O limite é alto demais.");
            DomainExceptionValidation.When(percentual > PercentualMaximo, "O limite não pode passar de 100% da receita.");

            Valor = valor;
            Percentual = percentual;
        }

        private static decimal? Arredondar(decimal? numero) =>
            numero is null ? null : Math.Round(numero.Value, 2, MidpointRounding.AwayFromZero);
    }
}
