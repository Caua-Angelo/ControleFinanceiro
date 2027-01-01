using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using FluentAssertions;

namespace ControleFinanceiro.Test.Unit.Domain
{
    public class UsuarioTests
    {
        [Theory]
        [InlineData("Ana Souza", "Ana Souza")]
        [InlineData("  Ana   2000 🐙 ", "Ana")]
        [InlineData("D'Ávila-Sá", "D'Ávila-Sá")]
        [InlineData("Jo", "Minha conta")]
        [InlineData("123", "Minha conta")]
        [InlineData(null, "Minha conta")]
        public void PeloGoogle_AproveitaDoNomeSoOQueOOctapodAceita(string? doGoogle, string esperado)
        {
            var usuario = Usuario.PeloGoogle(doGoogle, " Ana@Gmail.com ", "1");

            usuario.Nome.Should().Be(esperado);
            usuario.Email.Should().Be("ana@gmail.com");
            usuario.TemSenha.Should().BeFalse();
            usuario.EmailConfirmadoEm.Should().BeNull();
        }

        [Fact]
        public void PeloGoogle_NomeCompridoEhCortado() =>
            Usuario.PeloGoogle(new string('a', 80), "ana@gmail.com", "1").Nome.Should().HaveLength(60);

        [Fact]
        public void InstanciarUsuario_DadosValidos_NaoDeveRetornarDomainExceptionValidation()
        {
            Action action = () =>
                new Usuario(
                    "José do Pastel",
                    new DateOnly(1995, 1, 1),
                    "email@teste.com",
                    "hash"
                );

            action.Should().NotThrow();
        }

        [Fact]
        public void InstanciarUsuario_NomeVazio_DeveRetornarExcecao()
        {
            Action action = () =>
                new Usuario(
                    "",
                    new DateOnly(1995, 1, 1),
                    "email@teste.com",
                    "hash"
                );

            action.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("Informe o seu nome.");
        }

        [Fact]
        public void InstanciarUsuario_NomeComCaracteresInvalidos_DeveRetornarExcecao()
        {
            Action action = () =>
                new Usuario(
                    "Caua123",
                    new DateOnly(1995, 1, 1),
                    "email@teste.com",
                    "hash"
                );

            action.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("No nome, use só letras, espaço, hífen e apóstrofo.");
        }

        [Fact]
        public void InstanciarUsuario_NomeMuitoCurto_DeveRetornarExcecao()
        {
            Action action = () =>
                new Usuario(
                    "Ca",
                    new DateOnly(1995, 1, 1),
                    "email@teste.com",
                    "hash"
                );

            action.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("O nome precisa ter de 3 a 60 letras.");
        }

        [Fact]
        public void InstanciarUsuario_NomeMuitoGrande_DeveRetornarExcecao()
        {
            Action action = () =>
                new Usuario(
                    "Caaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
                    new DateOnly(1995, 1, 1),
                    "email@teste.com",
                    "hash"
                );

            action.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("O nome precisa ter de 3 a 60 letras.");
        }

        [Fact]
        public void InstanciarUsuario_DataNascimentoFutura_DeveRetornarExcecao()
        {
            var dataFutura = DateOnly.FromDateTime(DateTime.Today.AddDays(1));

            Action action = () =>
                new Usuario(
                    "Caua",
                    dataFutura,
                    "email@teste.com",
                    "hash"
                );

            action.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("A data de nascimento não pode ser uma data futura.");
        }

        [Fact]
        public void InstanciarUsuario_GravaEmailNormalizado()
        {
            var usuario = new Usuario("Caua", new DateOnly(1995, 1, 1), " Caua@Teste.COM ", "hash");

            usuario.Email.Should().Be("caua@teste.com");
        }

        [Theory]
        [InlineData(" ANA@Teste.com ", "ana@teste.com")]
        [InlineData("ana@teste.com", "ana@teste.com")]
        [InlineData(null, "")]
        public void NormalizarEmail_TiraEspacosEMaiusculas(string? digitado, string esperado)
        {
            Usuario.NormalizarEmail(digitado).Should().Be(esperado);
        }

        [Fact]
        public void InstanciarUsuario_EmailInvalido_DeveRetornarExcecao()
        {
            Action action = () =>
                new Usuario(
                    "Caua",
                    new DateOnly(1995, 1, 1),
                    "email@teste.",
                    "hash"
                );

            action.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("O e-mail informado não é válido.");
        }

        [Fact]
        public void Update_DadosValidos_NaoDeveLancarExcecao()
        {
            var usuario = new Usuario(
                "Caua",
                new DateOnly(1995, 1, 1),
                "caua@gmail.com",
                "hash"
            );

            Action act = () =>
                usuario.Update(
                    "Caua Silva",
                    new DateOnly(1990, 1, 1)
                );

            act.Should().NotThrow();
        }

        [Fact]
        public void Update_DadosInvalidos_DeveLancarExcecao()
        {
            var usuario = new Usuario(
                "Caua",
                new DateOnly(1995, 1, 1),
                "caua@gmail.com",
                "hash"
            );

            Action act = () =>
                usuario.Update(
                    "",
                    new DateOnly(1990, 1, 1)
                );

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("Informe o seu nome.");
        }

        [Fact]
        public void AlterarSenha_SenhaValida_NaoDeveLancarExcecao()
        {
            var usuario = new Usuario(
                "Caua",
                new DateOnly(1995, 1, 1),
                "caua@gmail.com",
                "hash"
            );

            Action act = () => usuario.AlterarSenha("novoHash");

            act.Should().NotThrow();
        }

        [Fact]
        public void AlterarSenha_SenhaVazia_DeveLancarExcecao()
        {
            var usuario = new Usuario(
                "Caua",
                new DateOnly(1995, 1, 1),
                "caua@gmail.com",
                "hash"
            );

            Action act = () => usuario.AlterarSenha("");

            act.Should()
                .Throw<DomainExceptionValidation>()
                .WithMessage("A senha não pode ser vazia.");
        }
    
        [Fact]
        public void RedefinirSenha_TrocaHashEIncrementaVersaoSessao()
        {
            var usuario = new Usuario("Caua", new DateOnly(1995, 1, 1), "caua@gmail.com", "hash");
            usuario.VersaoSessao.Should().Be(0);

            usuario.RedefinirSenha("novoHash");
            usuario.RedefinirSenha("outroHash");

            usuario.HashSenha.Should().Be("outroHash");
            usuario.VersaoSessao.Should().Be(2);
        }

        [Fact]
        public void Bloquear_EncerraASessao_GuardaAPrimeiraData_EDesbloquearSoLiberaAEntrada()
        {
            var agora = new DateTime(2027, 1, 1, 10, 0, 0, DateTimeKind.Utc);
            var usuario = new Usuario("Caua", new DateOnly(1995, 1, 1), "caua@gmail.com", "hash");

            usuario.Bloquear(agora);
            usuario.Bloquear(agora.AddDays(1));
            usuario.BloqueadoEm.Should().Be(agora);
            usuario.RedefinirSenha("outro");
            usuario.BloqueadoEm.Should().Be(agora);
            var versao = usuario.VersaoSessao;
            versao.Should().BeGreaterThan(0);

            usuario.Desbloquear();
            usuario.BloqueadoEm.Should().BeNull();
            usuario.VersaoSessao.Should().Be(versao);
        }

        [Fact]
        public void DefinirTema_NasceVazio_ESoAceitaClaroEEscuro()
        {
            var usuario = new Usuario("Caua", new DateOnly(1995, 1, 1), "caua@gmail.com", "hash");
            usuario.Tema.Should().BeNull();

            usuario.DefinirTema("claro");
            usuario.DefinirTema("escuro");
            foreach (var invalido in new[] { "roxo", "", "Claro", null })
                usuario.Invoking(u => u.DefinirTema(invalido!)).Should().Throw<DomainExceptionValidation>();

            usuario.Tema.Should().Be("escuro");
        }

        [Fact]
        public void DefinirMoeda_NasceVazia_ESoAceitaAsDaLista()
        {
            var usuario = new Usuario("Caua", new DateOnly(1995, 1, 1), "caua@gmail.com", "hash");
            usuario.Moeda.Should().BeNull();

            foreach (var moeda in new[] { "BRL", "USD", "EUR", "GBP" })
                usuario.DefinirMoeda(moeda);
            foreach (var invalida in new[] { "usd", "JPY", "", "R$", null })
                usuario.Invoking(u => u.DefinirMoeda(invalida!)).Should().Throw<DomainExceptionValidation>();

            usuario.Moeda.Should().Be("GBP");
        }

        [Fact]
        public void RedefinirSenha_HashVazio_NaoMudaVersao()
        {
            var usuario = new Usuario("Caua", new DateOnly(1995, 1, 1), "caua@gmail.com", "hash");

            Action act = () => usuario.RedefinirSenha("");

            act.Should().Throw<DomainExceptionValidation>();
            usuario.VersaoSessao.Should().Be(0);
            usuario.HashSenha.Should().Be("hash");
        }

        [Fact]
        public void ConfirmarEmail_ContaNovaNasceSemConfirmacao_EGuardaSoAPrimeiraData()
        {
            var agora = new DateTime(2026, 12, 23, 10, 0, 0, DateTimeKind.Utc);
            var usuario = new Usuario("Caua", new DateOnly(1995, 1, 1), "caua@gmail.com", "hash");
            usuario.EmailConfirmadoEm.Should().BeNull();
            usuario.CriadoEm.Should().BeNull();

            usuario.RegistrarCriacao(agora);
            usuario.ConfirmarEmail(agora.AddHours(1));
            usuario.ConfirmarEmail(agora.AddHours(2));

            usuario.CriadoEm.Should().Be(agora);
            usuario.EmailConfirmadoEm.Should().Be(agora.AddHours(1));
        }
}
}