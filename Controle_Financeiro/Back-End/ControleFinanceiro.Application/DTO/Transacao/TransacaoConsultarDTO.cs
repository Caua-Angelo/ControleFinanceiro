using ControleFinanceiro.Domain.Enums;

namespace ControleFinanceiro.Application.DTO.Transacao
{
    public class TransacaoConsultarDTO
    {
        public int Id { get; set; }
        public string Descricao { get; set; } = string.Empty;
        public decimal Valor { get; set; }
        public TipoTransacao Tipo { get; set; }

        public int UsuarioId { get; set; }
        /// <summary>Vazio na lista, que não carrega o usuário.</summary>
        public string? UsuarioNome { get; set; }

        public int CategoriaId { get; set; }
        public string CategoriaDescricao { get; set; } = string.Empty;
        public FinalidadeCategoria FinalidadeCategoria { get; set; }

        public DateOnly Data { get; set; }

        public int? CartaoId { get; set; }
        public string? CartaoNome { get; set; }

        /// <summary>Preenchido quando a transação foi lançada por uma recorrência que ainda existe.</summary>
        public int? RecorrenciaId { get; set; }

        /// <summary>Preenchido quando a transação veio de um extrato importado.</summary>
        public string? IdentificadorImportacao { get; set; }

        /// <summary>Quantidade comprada ou vendida, em investimentos e vendas. Vazia nos lançamentos antigos.</summary>
        public decimal? Quantidade { get; set; }

        /// <summary>Despesa que é dinheiro devolvido (estorno ou reembolso).</summary>
        public bool Devolucao { get; set; }
    }
}