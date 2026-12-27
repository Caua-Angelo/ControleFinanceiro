using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Domain
{
    public class TokenConfirmacaoEmailTests
    {
        private static readonly DateTime Criado = new(2026, 12, 21, 10, 0, 0, DateTimeKind.Utc);

        private static TokenConfirmacaoEmail NovoToken() =>
            new(1, "hash", Criado, Criado.AddHours(24));

        [Fact]
        public void EstaValido_DentroDaValidade_DeveSerVerdadeiro()
        {
            NovoToken().EstaValido(Criado.AddHours(24).AddSeconds(-1)).Should().BeTrue();
        }

        [Fact]
        public void EstaValido_Vencido_DeveSerFalso()
        {
            NovoToken().EstaValido(Criado.AddHours(24)).Should().BeFalse();
        }

        [Fact]
        public void MarcarComoUsado_DepoisDisso_NaoEstaMaisValido()
        {
            var token = NovoToken();
            token.MarcarComoUsado(Criado.AddMinutes(5));

            token.UsadoEm.Should().Be(Criado.AddMinutes(5));
            token.EstaValido(Criado.AddMinutes(6)).Should().BeFalse();
        }

        [Fact]
        public void MarcarComoUsado_DuasVezes_DeveLancarExcecao()
        {
            var token = NovoToken();
            token.MarcarComoUsado(Criado.AddMinutes(5));

            var act = () => token.MarcarComoUsado(Criado.AddMinutes(6));

            act.Should().Throw<DomainExceptionValidation>().WithMessage("Este link não vale mais: ele venceu ou já foi usado.");
        }

        [Fact]
        public void MarcarComoUsado_Vencido_DeveLancarExcecao()
        {
            var act = () => NovoToken().MarcarComoUsado(Criado.AddHours(25));

            act.Should().Throw<DomainExceptionValidation>();
        }

        [Fact]
        public void Criar_HashVazio_DeveLancarExcecao()
        {
            var act = () => new TokenConfirmacaoEmail(1, " ", Criado, Criado.AddHours(24));

            act.Should().Throw<DomainExceptionValidation>().WithMessage("O hash do token não pode ser vazio.");
        }

        [Fact]
        public void Criar_ValidadeAntesDaCriacao_DeveLancarExcecao()
        {
            var act = () => new TokenConfirmacaoEmail(1, "hash", Criado, Criado);

            act.Should().Throw<DomainExceptionValidation>();
        }
    }
}
