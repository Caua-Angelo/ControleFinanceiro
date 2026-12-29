
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Validation;
using System.Text.RegularExpressions;

namespace ControleFinanceiro.Domain.Models
{
    public class Transacao
    {
        private const int AnosAFrente = 5;

        /// <summary>Categoria de receita das vendas de ativos, a única receita que aceita quantidade.</summary>
        public const string CategoriaVendas = "Vendas";

        public int Id { get; private set; }

        public string Descricao { get; private set; } = null!;

        public decimal Valor { get; private set; }

        public TipoTransacao Tipo { get; private set; }

        public DateOnly Data { get; private set; }

        public int CategoriaId { get; private set; }
        public Categoria Categoria { get; private set; } = null!;

        public int UsuarioId { get; private set; }
        public Usuario Usuario { get; private set; } = null!;

        public int? CartaoId { get; private set; }
        public Cartao? Cartao { get; private set; }

        /// <summary>Preenchida quando a transação foi lançada por uma recorrência.</summary>
        public int? RecorrenciaId { get; private set; }
        public Recorrencia? Recorrencia { get; private set; }

        /// <summary>Preenchido quando a transação veio de um extrato. Impede importar a mesma linha duas vezes.</summary>
        public string? IdentificadorImportacao { get; private set; }

        /// <summary>Quantas cotas, ações ou frações foram compradas ou vendidas. Vazia nos lançamentos antigos.</summary>
        public decimal? Quantidade { get; private set; }

        /// <summary>
        /// Dinheiro que voltou de uma compra (estorno ou reembolso). Só em despesa: o valor é positivo e diminui os gastos
        /// da categoria e, no cartão, a fatura.
        /// </summary>
        public bool Devolucao { get; private set; }

        protected Transacao() { }

        public Transacao(string descricao,decimal valor,TipoTransacao tipo,Categoria categoria,Usuario usuario,DateOnly data,Cartao? cartao = null,decimal? quantidade = null,bool devolucao = false)
        {
            ValidateDomain(descricao,valor,tipo,categoria,usuario,data,cartao,quantidade,devolucao);
        }

        /// <summary>Transação de uma recorrência no dia marcado.</summary>
        public static Transacao DaRecorrencia(Recorrencia recorrencia, DateOnly data) =>
            new(recorrencia.Descricao, recorrencia.Valor, recorrencia.Tipo, recorrencia.Categoria,
                recorrencia.Usuario, data, recorrencia.Cartao)
            {
                Recorrencia = recorrencia
            };

        /// <summary>Transação lida de um extrato. O identificador é o resumo SHA-256 da linha, em hexadecimal.</summary>
        public static Transacao DoExtrato(string identificador, string descricao, decimal valor, TipoTransacao tipo, Categoria categoria, Usuario usuario, DateOnly data, Cartao? cartao, bool devolucao = false)
        {
            DomainExceptionValidation.When(
                !Regex.IsMatch(identificador ?? string.Empty, @"\A[0-9a-f]{64}\z"),
                "O identificador da linha importada é inválido.");

            return new(descricao, valor, tipo, categoria, usuario, data, cartao, devolucao: devolucao)
            {
                IdentificadorImportacao = identificador
            };
        }

        public void Update(string descricao,decimal valor,TipoTransacao tipo,Categoria categoria,Usuario usuario,DateOnly data,Cartao? cartao = null,decimal? quantidade = null,bool devolucao = false)
        {
            ValidateDomain(descricao,valor,tipo,categoria,usuario,data,cartao,quantidade,devolucao);
        }

        /// <summary>Só compras de investimento e vendas guardam quantidade: é com ela que o site calcula o preço médio.</summary>
        public static bool AceitaQuantidade(TipoTransacao tipo, Categoria? categoria) =>
            tipo == TipoTransacao.Investimento
            || (tipo == TipoTransacao.Receita && categoria?.Descricao == CategoriaVendas);

        /// <summary>Regras que valem para a transação e para a recorrência que a lança. Devolve a descrição sem espaços nas pontas.</summary>
        internal static string ValidarDados(string descricao, decimal valor, TipoTransacao tipo, Categoria categoria, Usuario usuario, Cartao? cartao)
        {
            descricao = descricao?.Trim() ?? string.Empty;

            DomainExceptionValidation.When(
                string.IsNullOrWhiteSpace(descricao),
                "A descrição da transação é obrigatória.");

            DomainExceptionValidation.When(
                descricao.Length < 3 || descricao.Length > 100,
                "A descrição deve ter entre 3 e 100 caracteres.");

            DomainExceptionValidation.When(
                !Regex.IsMatch(descricao, @"^[\p{L}\p{N}\s.,()+\-]+$"),
                "Na descrição, use só letras, números e os sinais . , ( ) + -");

            DomainExceptionValidation.When(
                valor <= 0,
                "O valor da transação deve ser maior que zero.");

            DomainExceptionValidation.When(
                !Enum.IsDefined(typeof(TipoTransacao), tipo),
                "Escolha se é receita, despesa ou investimento.");

            DomainExceptionValidation.When(
                categoria is null,
                "Categoria é obrigatória.");

            DomainExceptionValidation.When(
                usuario is null,
                "Usuário é obrigatório.");

            // A finalidade da categoria deve corresponder exatamente ao tipo.
            var finalidadeEsperada = tipo switch
            {
                TipoTransacao.Despesa => FinalidadeCategoria.Despesa,
                TipoTransacao.Receita => FinalidadeCategoria.Receita,
                TipoTransacao.Investimento => FinalidadeCategoria.Investimento,
                _ => throw new DomainExceptionValidation("Escolha se é receita, despesa ou investimento.")
            };

            var mensagemCategoriaIncompativel = tipo switch
            {
                TipoTransacao.Despesa => "Essa categoria não é de despesa. Escolha outra.",
                TipoTransacao.Receita => "Essa categoria não é de receita. Escolha outra.",
                TipoTransacao.Investimento => "Essa categoria não é de investimento. Escolha outra.",
                _ => "Essa categoria não combina com o tipo da transação. Escolha outra."
            };

            DomainExceptionValidation.When(
                categoria.Finalidade != finalidadeEsperada,
                mensagemCategoriaIncompativel);

            // Cartões são permitidos somente em despesas.
            DomainExceptionValidation.When(
                cartao != null && tipo != TipoTransacao.Despesa,
                "Só despesas podem ser pagas com cartão de crédito.");

            DomainExceptionValidation.When(
                cartao != null && cartao.UsuarioId != usuario.Id,
                "Este cartão não existe mais. Atualize a página.");

            return descricao;
        }

        private void ValidateDomain(string descricao,decimal valor,TipoTransacao tipo,Categoria categoria,Usuario usuario,DateOnly data,Cartao? cartao,decimal? quantidade,bool devolucao)
        {
            descricao = ValidarDados(descricao, valor, tipo, categoria, usuario, cartao);

            DomainExceptionValidation.When(
                devolucao && tipo != TipoTransacao.Despesa,
                "Só despesas podem ser marcadas como dinheiro devolvido.");

            DomainExceptionValidation.When(
                quantidade is not null && !AceitaQuantidade(tipo, categoria),
                "Só investimentos e vendas têm quantidade.");

            DomainExceptionValidation.When(
                quantidade is <= 0,
                "A quantidade deve ser maior que zero.");

            DomainExceptionValidation.When(
                quantidade is not null && quantidade != Math.Round(quantidade.Value, 8),
                "Use até 8 casas decimais na quantidade.");

            DomainExceptionValidation.When(
                quantidade >= 1_000_000_000_000m,
                "A quantidade é grande demais.");

            DomainExceptionValidation.When(
                data == default,
                "A data da transação é obrigatória.");

            // Pega ano digitado errado, como 2206. É o alcance da compra em 60 parcelas.
            DomainExceptionValidation.When(
                data > DateOnly.FromDateTime(DateTime.Today).AddYears(AnosAFrente),
                $"A data da transação pode ser de até {AnosAFrente} anos à frente.");

            // Atribuições
            Descricao = descricao;
            Valor = valor;
            Tipo = tipo;

            Categoria = categoria;
            CategoriaId = categoria.Id;

            Usuario = usuario;
            UsuarioId = usuario.Id;

            Data = data;

            Cartao = cartao;
            CartaoId = cartao?.Id;

            Quantidade = quantidade;

            Devolucao = devolucao;
        }
    }
}
