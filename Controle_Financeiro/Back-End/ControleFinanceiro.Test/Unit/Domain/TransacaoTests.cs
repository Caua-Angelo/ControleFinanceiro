using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Domain
{
    public class TransacaoTests
    {
        private readonly Usuario _usuarioValido;
        private readonly Categoria _categoriaDeValida;
        private readonly Categoria _categoriaReValida;
        private readonly Categoria _categoriaInvestimento;

        private readonly DateOnly _hoje =
            DateOnly.FromDateTime(DateTime.Today);

        public TransacaoTests()
        {
            _usuarioValido = new Usuario(
                "Caua",
                new DateOnly(2000, 1, 1),
                "caua@gmail.com",
                "hash"
            );

            _categoriaDeValida = new Categoria(
                "Alimentacao",
                FinalidadeCategoria.Despesa
            );

            _categoriaReValida = new Categoria(
                "Salario",
                FinalidadeCategoria.Receita
            );
            _categoriaInvestimento = new Categoria(
                "Investimentos",
                FinalidadeCategoria.Investimento
);
        }

        [Fact]
        public void Devolucao_EmDespesaNoCartao_Guarda()
        {
            var cartao = new Cartao("Nubank", "cartao-roxo", 10, 17, _usuarioValido);

            var transacao = new Transacao("Estorno Renner", 89.90m, TipoTransacao.Despesa, _categoriaDeValida, _usuarioValido, _hoje, cartao, devolucao: true);

            transacao.Devolucao.Should().BeTrue();
            transacao.Valor.Should().Be(89.90m);
        }

        [Fact]
        public void Devolucao_SemInformar_FicaDesmarcada()
        {
            var transacao = new Transacao("Mercado", 100, TipoTransacao.Despesa, _categoriaDeValida, _usuarioValido, _hoje);

            transacao.Devolucao.Should().BeFalse();
        }

        [Fact]
        public void Devolucao_EmReceita_Recusa()
        {
            Action act = () => new Transacao("Reembolso", 250, TipoTransacao.Receita, _categoriaReValida, _usuarioValido, _hoje, devolucao: true);

            act.Should().Throw<DomainExceptionValidation>().WithMessage("Só despesas podem ser marcadas como dinheiro devolvido.");
        }

        [Fact]
        public void Devolucao_EmInvestimento_Recusa()
        {
            Action act = () => new Transacao("PETR4", 200, TipoTransacao.Investimento, _categoriaInvestimento, _usuarioValido, _hoje, devolucao: true);

            act.Should().Throw<DomainExceptionValidation>().WithMessage("Só despesas podem ser marcadas como dinheiro devolvido.");
        }

        [Fact]
        public void Devolucao_NoUpdate_MarcaEDesmarca()
        {
            var transacao = new Transacao("Estorno Renner", 89.90m, TipoTransacao.Despesa, _categoriaDeValida, _usuarioValido, _hoje);

            transacao.Update("Estorno Renner", 89.90m, TipoTransacao.Despesa, _categoriaDeValida, _usuarioValido, _hoje, devolucao: true);
            transacao.Devolucao.Should().BeTrue();

            transacao.Update("Estorno Renner", 89.90m, TipoTransacao.Despesa, _categoriaDeValida, _usuarioValido, _hoje);
            transacao.Devolucao.Should().BeFalse();
        }

        [Fact]
        public void Devolucao_DoExtrato_Guarda()
        {
            var transacao = Transacao.DoExtrato(new string('a', 64), "Estorno Renner", 89.90m, TipoTransacao.Despesa, _categoriaDeValida, _usuarioValido, _hoje, null, devolucao: true);

            transacao.Devolucao.Should().BeTrue();
        }

        [Theory]
        [InlineData("10")]
        [InlineData("0.00000001")]
        public void Quantidade_EmInvestimento_Guarda(string texto)
        {
            // Pelo texto: um double como 1E-08 não vira o decimal exato.
            var quantidade = decimal.Parse(texto, System.Globalization.CultureInfo.InvariantCulture);

            var transacao = new Transacao("PETR4", 200, TipoTransacao.Investimento, _categoriaInvestimento, _usuarioValido, _hoje, quantidade: quantidade);

            transacao.Quantidade.Should().Be(quantidade);
        }

        [Fact]
        public void Quantidade_NaVenda_Guarda()
        {
            var vendas = new Categoria(Transacao.CategoriaVendas, FinalidadeCategoria.Receita);

            var transacao = new Transacao("PETR4", 250, TipoTransacao.Receita, vendas, _usuarioValido, _hoje, quantidade: 10);

            transacao.Quantidade.Should().Be(10);
        }

        [Fact]
        public void Quantidade_EmOutraReceita_Recusa()
        {
            Action act = () => new Transacao("Salario", 3000, TipoTransacao.Receita, _categoriaReValida, _usuarioValido, _hoje, quantidade: 1);

            act.Should().Throw<DomainExceptionValidation>().WithMessage("Só investimentos e vendas têm quantidade.");
        }

        [Fact]
        public void Quantidade_EmDespesa_Recusa()
        {
            Action act = () => new Transacao("Mercado", 100, TipoTransacao.Despesa, _categoriaDeValida, _usuarioValido, _hoje, quantidade: 1);

            act.Should().Throw<DomainExceptionValidation>();
        }

        [Theory]
        [InlineData(0)]
        [InlineData(-1)]
        public void Quantidade_ZeroOuNegativa_Recusa(int quantidade)
        {
            Action act = () => new Transacao("PETR4", 200, TipoTransacao.Investimento, _categoriaInvestimento, _usuarioValido, _hoje, quantidade: quantidade);

            act.Should().Throw<DomainExceptionValidation>().WithMessage("A quantidade deve ser maior que zero.");
        }

        [Fact]
        public void Quantidade_ComMaisDeOitoCasas_Recusa()
        {
            Action act = () => new Transacao("BTC", 200, TipoTransacao.Investimento, _categoriaInvestimento, _usuarioValido, _hoje, quantidade: 0.000000001m);

            act.Should().Throw<DomainExceptionValidation>().WithMessage("Use até 8 casas decimais na quantidade.");
        }

        [Fact]
        public void Quantidade_SemInformar_FicaVazia()
        {
            var transacao = new Transacao("PETR4", 200, TipoTransacao.Investimento, _categoriaInvestimento, _usuarioValido, _hoje);

            transacao.Quantidade.Should().BeNull();
        }

        [Fact]
        public void InstanciarTransacao_DadosValidos_NaoDeveLancarExcecao()
        {
            Action act = () => new Transacao(
                "Mercado",
                100,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                _usuarioValido,
                _hoje
            );

            act.Should().NotThrow();
        }

        [Fact]
        public void InstanciarTransacao_MenorDeIdadeDespesa_NaoDeveLancarExcecao()
        {
            var menorDeIdade = new Usuario(
                "Caua",
                DateOnly.FromDateTime(DateTime.Today.AddYears(-17)),
                "caua@gmail.com",
                "hash"
            );

            Action act = () => new Transacao(
                "Mercado",
                100,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                menorDeIdade,
                _hoje
            );

            act.Should().NotThrow();
        }

        [Fact]
        public void DescricaoComSinalDeMais_DeveSerAceitaAoCriarEEditar()
        {
            var transacao = new Transacao("Bolo + suco", 100, TipoTransacao.Despesa, _categoriaDeValida, _usuarioValido, _hoje);
            transacao.Descricao.Should().Be("Bolo + suco");

            transacao.Update("Tesouro IPCA+ 2035", 100, TipoTransacao.Despesa, _categoriaDeValida, _usuarioValido, _hoje);
            transacao.Descricao.Should().Be("Tesouro IPCA+ 2035");
        }

        [Theory]
        [InlineData("", 100, "A descrição da transação é obrigatória.")]
        [InlineData("Me", 100, "A descrição deve ter entre 3 e 100 caracteres.")]
        [InlineData("Mercadooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooooo", 100, "A descrição deve ter entre 3 e 100 caracteres.")]
        [InlineData("Mercado!", 100, "Na descrição, use só letras, números e os sinais . , ( ) + -")]
        [InlineData("Mercado", 0, "O valor da transação deve ser maior que zero.")]
        [InlineData("Mercado", -1, "O valor da transação deve ser maior que zero.")]
        public void InstanciarTransacao_DadosInvalidos_DeveLancarExcecao(
            string descricao,
            decimal valor,
            string mensagemEsperada)
        {
            Action act = () => new Transacao(
                descricao,
                valor,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                _usuarioValido,
                _hoje
            );

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage(mensagemEsperada);
        }

        [Fact]
        public void InstanciarTransacao_CategoriaNula_DeveLancarExcecao()
        {
            Action act = () => new Transacao(
                "Mercado",
                100,
                TipoTransacao.Despesa,
                null,
                _usuarioValido,
                _hoje
            );

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("Categoria é obrigatória.");
        }

        [Fact]
        public void InstanciarTransacao_UsuarioNulo_DeveLancarExcecao()
        {
            Action act = () => new Transacao(
                "Mercado",
                100,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                null,
                _hoje
            );

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("Usuário é obrigatório.");
        }

        [Fact]
        public void InstanciarTransacao_DataDefault_DeveLancarExcecao()
        {
            Action act = () => new Transacao(
                "Mercado",
                100,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                _usuarioValido,
                default(DateOnly)
            );

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("A data da transação é obrigatória.");
        }

        [Fact]
        public void InstanciarTransacao_TipoInvalido_DeveLancarExcecao()
        {
            Action act = () => new Transacao(
                "Mercado",
                100,
                (TipoTransacao)99,
                _categoriaDeValida,
                _usuarioValido,
                _hoje
            );

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("Escolha se é receita, despesa ou investimento.");
        }

        [Fact]
        public void InstanciarTransacao_CategoriaReceitaEmDespesa_DeveLancarExcecao()
        {
            Action act = () => new Transacao(
                "Mercado",
                100,
                TipoTransacao.Despesa,
                _categoriaReValida,
                _usuarioValido,
                _hoje
            );

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("Essa categoria não é de despesa. Escolha outra.");
        }

        [Fact]
        public void InstanciarTransacao_CategoriaDespesaEmReceita_DeveLancarExcecao()
        {
            Action act = () => new Transacao(
                "Salario",
                100,
                TipoTransacao.Receita,
                _categoriaDeValida,
                _usuarioValido,
                _hoje
            );

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("Essa categoria não é de receita. Escolha outra.");
        }

        [Fact]
        public void Update_DadosValidos_NaoDeveLancarExcecao()
        {
            var transacao = new Transacao(
                "Mercado",
                100,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                _usuarioValido,
                _hoje
            );

            Action act = () => transacao.Update(
                "Mercado atualizado",
                200,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                _usuarioValido,
                _hoje
            );

            act.Should().NotThrow();
        }

        [Fact]
        public void Update_DadosInvalidos_DeveLancarExcecao()
        {
            var transacao = new Transacao(
                "Mercado",
                100,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                _usuarioValido,
                _hoje
            );

            Action act = () => transacao.Update(
                "",
                200,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                _usuarioValido,
                _hoje
            );

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("A descrição da transação é obrigatória.");
        }
        [Fact]
        public void InstanciarTransacao_InvestimentoComCategoriaInvestimento_NaoDeveLancarExcecao()
        {
            Action act = () => new Transacao(
                "Compra de ações",
                100,
                TipoTransacao.Investimento,
                _categoriaInvestimento,
                _usuarioValido,
                _hoje
            );

            act.Should().NotThrow();
        }

        [Theory]
        [InlineData(TipoTransacao.Despesa, FinalidadeCategoria.Investimento)]
        [InlineData(TipoTransacao.Investimento, FinalidadeCategoria.Despesa)]
        [InlineData(TipoTransacao.Investimento, FinalidadeCategoria.Receita)]
        public void InstanciarTransacao_CategoriaIncompativelComTipo_DeveLancarExcecao(
            TipoTransacao tipo,
            FinalidadeCategoria finalidade)
        {
            var categoria = new Categoria("Categoria valida", finalidade);

            Action act = () => new Transacao(
                "Movimentacao valida",
                100,
                tipo,
                categoria,
                _usuarioValido,
                _hoje
            );

            act.Should().Throw<DomainExceptionValidation>();
        }

        [Theory]
        [InlineData(TipoTransacao.Receita)]
        [InlineData(TipoTransacao.Investimento)]
        public void InstanciarTransacao_TipoSemDespesaComCartao_DeveLancarExcecao(
            TipoTransacao tipo)
        {
            var cartao = new Cartao("Nubank", "cartao-roxo", 10, 17, _usuarioValido);
            var finalidade = tipo == TipoTransacao.Receita
                ? FinalidadeCategoria.Receita
                : FinalidadeCategoria.Investimento;
            var categoria = new Categoria("Categoria valida", finalidade);

            Action act = () => new Transacao(
                "Movimentacao valida",
                100,
                tipo,
                categoria,
                _usuarioValido,
                _hoje,
                cartao
            );

            act.Should().Throw<DomainExceptionValidation>();
        }

        [Fact]
        public void InstanciarTransacao_DespesaComCartao_DeveSerPermitida()
        {
            var cartao = new Cartao("Nubank", "cartao-roxo", 10, 17, _usuarioValido);

            Action act = () => new Transacao(
                "Compra no cartao",
                100,
                TipoTransacao.Despesa,
                _categoriaDeValida,
                _usuarioValido,
                _hoje,
                cartao
            );

            act.Should().NotThrow();
        }

        [Theory]
        [InlineData(TipoTransacao.Receita)]
        [InlineData(TipoTransacao.Despesa)]
        [InlineData(TipoTransacao.Investimento)]
        public void InstanciarTransacao_DataFutura_AceitaAte5Anos(TipoTransacao tipo)
        {
            var categoria = CategoriaParaTipo(tipo);
            var limite = DateOnly.FromDateTime(DateTime.Today).AddYears(5);

            Transacao Criar(DateOnly data) =>
                new("Movimentacao futura", 100, tipo, categoria, _usuarioValido, data);

            Criar(limite).Data.Should().Be(limite);

            Action alem = () => Criar(limite.AddDays(1));
            alem.Should().Throw<DomainExceptionValidation>()
                .WithMessage("A data da transação pode ser de até 5 anos à frente.");
        }

        [Theory]
        [InlineData(TipoTransacao.Receita)]
        [InlineData(TipoTransacao.Despesa)]
        [InlineData(TipoTransacao.Investimento)]
        public void InstanciarTransacao_MenorDeIdadeTodosTipos_DeveSerPermitida(TipoTransacao tipo)
        {
            var menorDeIdade = new Usuario(
                "Caua",
                DateOnly.FromDateTime(DateTime.Today.AddYears(-17)),
                "menor@teste.com",
                "hash"
            );

            Action act = () => new Transacao(
                "Movimentacao do menor",
                100,
                tipo,
                CategoriaParaTipo(tipo),
                menorDeIdade,
                _hoje
            );

            act.Should().NotThrow();
        }

        private static Categoria CategoriaParaTipo(TipoTransacao tipo)
        {
            var finalidade = tipo switch
            {
                TipoTransacao.Receita => FinalidadeCategoria.Receita,
                TipoTransacao.Despesa => FinalidadeCategoria.Despesa,
                TipoTransacao.Investimento => FinalidadeCategoria.Investimento,
                _ => throw new ArgumentOutOfRangeException(nameof(tipo))
            };

            return new Categoria("Categoria valida", finalidade);
        }
    }
}
