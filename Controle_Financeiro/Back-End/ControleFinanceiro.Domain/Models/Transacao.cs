
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Validation;
using System.Text.RegularExpressions;

namespace ControleFinanceiro.Domain.Models
{
    public class Transacao
    {
        private const int AnosAFrente = 5;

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

        protected Transacao() { }

        public Transacao(string descricao,decimal valor,TipoTransacao tipo,Categoria categoria,Usuario usuario,DateOnly data,Cartao? cartao = null)
        {
            ValidateDomain(descricao,valor,tipo,categoria,usuario,data,cartao);
        }

        /// <summary>Transação de uma recorrência no dia marcado.</summary>
        public static Transacao DaRecorrencia(Recorrencia recorrencia, DateOnly data) =>
            new(recorrencia.Descricao, recorrencia.Valor, recorrencia.Tipo, recorrencia.Categoria,
                recorrencia.Usuario, data, recorrencia.Cartao)
            {
                Recorrencia = recorrencia
            };

        /// <summary>Transação lida de um extrato. O identificador é o resumo SHA-256 da linha, em hexadecimal.</summary>
        public static Transacao DoExtrato(string identificador, string descricao, decimal valor, TipoTransacao tipo, Categoria categoria, Usuario usuario, DateOnly data, Cartao? cartao)
        {
            DomainExceptionValidation.When(
                !Regex.IsMatch(identificador ?? string.Empty, @"\A[0-9a-f]{64}\z"),
                "O identificador da linha importada é inválido.");

            return new(descricao, valor, tipo, categoria, usuario, data, cartao)
            {
                IdentificadorImportacao = identificador
            };
        }

        public void Update(string descricao,decimal valor,TipoTransacao tipo,Categoria categoria,Usuario usuario,DateOnly data,Cartao? cartao = null)
        {
            ValidateDomain(descricao,valor,tipo,categoria,usuario,data,cartao);
        }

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
                "A descrição contém caracteres inválidos.");

            DomainExceptionValidation.When(
                valor <= 0,
                "O valor da transação deve ser maior que zero.");

            DomainExceptionValidation.When(
                !Enum.IsDefined(typeof(TipoTransacao), tipo),
                "Tipo de transação inválido.");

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
                _ => throw new DomainExceptionValidation("Tipo de transação inválido.")
            };

            var mensagemCategoriaIncompativel = tipo switch
            {
                TipoTransacao.Despesa => "Categoria incompatível com uma despesa.",
                TipoTransacao.Receita => "Categoria incompatível com uma receita.",
                TipoTransacao.Investimento => "Categoria incompatível com um investimento.",
                _ => "Categoria incompatível com o tipo da transação."
            };

            DomainExceptionValidation.When(
                categoria.Finalidade != finalidadeEsperada,
                mensagemCategoriaIncompativel);

            // Cartões são permitidos somente em despesas.
            DomainExceptionValidation.When(
                cartao != null && tipo != TipoTransacao.Despesa,
                "Cartão só pode ser associado a uma despesa.");

            DomainExceptionValidation.When(
                cartao != null && cartao.UsuarioId != usuario.Id,
                "O cartão deve pertencer ao usuário da transação.");

            return descricao;
        }

        private void ValidateDomain(string descricao,decimal valor,TipoTransacao tipo,Categoria categoria,Usuario usuario,DateOnly data,Cartao? cartao)
        {
            descricao = ValidarDados(descricao, valor, tipo, categoria, usuario, cartao);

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
        }
    }
}
