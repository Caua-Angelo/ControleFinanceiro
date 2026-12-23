using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Validation;

namespace ControleFinanceiro.Domain.Models
{
    /// <summary>Quanto a conta quer gastar por mês em uma categoria de despesa. Vale para todos os meses.</summary>
    public class Orcamento
    {
        public const decimal ValorMaximo = 999_999_999.99m;

        public int Id { get; private set; }

        public int UsuarioId { get; private set; }

        public int CategoriaId { get; private set; }

        public decimal Valor { get; private set; }

        protected Orcamento() { }

        public Orcamento(int usuarioId, Categoria categoria, decimal valor)
        {
            DomainExceptionValidation.When(categoria.Finalidade != FinalidadeCategoria.Despesa,
                $"A categoria \"{categoria.Descricao}\" não é de despesa e não pode ter limite.");

            UsuarioId = usuarioId;
            CategoriaId = categoria.Id;
            AlterarValor(valor);
        }

        public void AlterarValor(decimal valor)
        {
            // O banco guarda centavos. Arredondar antes impede que 0,001 vire um limite zerado.
            valor = Math.Round(valor, 2, MidpointRounding.AwayFromZero);

            DomainExceptionValidation.When(valor <= 0, "O limite deve ser maior que zero.");
            DomainExceptionValidation.When(valor > ValorMaximo, "O limite é alto demais.");

            Valor = valor;
        }
    }
}
