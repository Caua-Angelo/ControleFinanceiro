using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Test.Unit.Services;

public class RecuperacaoSenhaServiceTests : IDisposable
{
    private readonly ApplicationDBContext _context;
    private readonly EmailSenderFalso _email = new();
    private readonly RelogioFixo _relogio = new(new DateTimeOffset(2026, 12, 21, 10, 0, 0, TimeSpan.Zero));
    private readonly ListaLogger<RecuperacaoSenhaService> _logger = new();
    private readonly RecuperacaoSenhaService _servico;
    private readonly Usuario _usuario;

    public RecuperacaoSenhaServiceTests()
    {
        _context = new ApplicationDBContext(new DbContextOptionsBuilder<ApplicationDBContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        _usuario = new Usuario("Fulano", new DateOnly(1990, 1, 1), "fulano@exemplo.com", BCrypt.Net.BCrypt.HashPassword("senhaAntiga1"));
        _context.Usuario.Add(_usuario);
        _context.SaveChanges();

        _servico = new RecuperacaoSenhaService(
            new UsuarioRepository(_context),
            new TokenRecuperacaoSenhaRepository(_context),
            new TokenConfirmacaoEmailRepository(_context),
            _email,
            new RecuperacaoSenhaOpcoes { FrontendBaseUrl = "https://site.test/" },
            _relogio,
            _logger);
    }

    public void Dispose() => _context.Dispose();

    [Fact]
    public async Task Solicitar_EmailSemConta_NaoEnviaNada()
    {
        await _servico.SolicitarAsync("ninguem@exemplo.com");

        _email.Enviados.Should().BeEmpty();
        (await _context.TokenRecuperacaoSenha.CountAsync()).Should().Be(0);
        _logger.Tudo.Should().NotContain("ninguem@exemplo.com");
    }

    [Fact]
    public async Task Solicitar_EmailComMaiusculasEEspacos_EnviaParaAConta()
    {
        await _servico.SolicitarAsync("  Fulano@Exemplo.COM ");

        _email.Enviados.Should().ContainSingle();
        _email.Enviados[0].Destinatario.Should().Be("fulano@exemplo.com");
        _email.Enviados[0].Link.Should().StartWith("https://site.test/redefinir-senha#token=");
    }

    [Fact]
    public async Task Solicitar_GuardaSoOHashComValidadeDe30Minutos()
    {
        await _servico.SolicitarAsync("fulano@exemplo.com");

        var token = _email.UltimoToken();
        var registro = await _context.TokenRecuperacaoSenha.SingleAsync();
        token.Length.Should().BeGreaterThanOrEqualTo(43);
        registro.HashToken.Should().NotBe(token).And.Be(TokenDeEmail.CalcularHash(token));
        registro.ExpiraEm.Should().Be(_relogio.Agora.UtcDateTime.AddMinutes(30));
    }

    [Fact]
    public async Task Solicitar_DuasVezes_InvalidaOTokenAnterior()
    {
        await _servico.SolicitarAsync("fulano@exemplo.com");
        var primeiro = _email.UltimoToken();
        await _servico.SolicitarAsync("fulano@exemplo.com");
        var segundo = _email.UltimoToken();

        var act = () => _servico.RedefinirAsync(primeiro, "senhaNova123");
        await act.Should().ThrowAsync<DomainExceptionValidation>().WithMessage(RecuperacaoSenhaOpcoes.MensagemLinkInvalido);

        await _servico.RedefinirAsync(segundo, "senhaNova123");
    }

    [Fact]
    public async Task Solicitar_QuartoPedidoNaHora_NaoGeraTokenNemEnvia()
    {
        for (var i = 0; i < 4; i++)
            await _servico.SolicitarAsync("fulano@exemplo.com");

        _email.Enviados.Should().HaveCount(3);
        (await _context.TokenRecuperacaoSenha.CountAsync()).Should().Be(3);

        _relogio.Avancar(TimeSpan.FromMinutes(61));
        await _servico.SolicitarAsync("fulano@exemplo.com");
        _email.Enviados.Should().HaveCount(4);
    }

    [Fact]
    public async Task Solicitar_ProvedorFora_NaoLancaENaoRegistraTokenNemEmail()
    {
        _email.Falhar = true;

        await _servico.SolicitarAsync("fulano@exemplo.com");

        (await _context.TokenRecuperacaoSenha.CountAsync()).Should().Be(1);
        _logger.Tudo.Should().Contain("Falha ao enviar").And.NotContain("fulano@exemplo.com").And.NotContain("token=");
    }

    [Fact]
    public async Task Redefinir_Sucesso_TrocaSenhaSobeVersaoEConsomeToken()
    {
        await _servico.SolicitarAsync("fulano@exemplo.com");
        var token = _email.UltimoToken();

        await _servico.RedefinirAsync(token, "senhaNova123");

        var usuario = await _context.Usuario.AsNoTracking().SingleAsync();
        BCrypt.Net.BCrypt.Verify("senhaNova123", usuario.HashSenha).Should().BeTrue();
        BCrypt.Net.BCrypt.Verify("senhaAntiga1", usuario.HashSenha).Should().BeFalse();
        usuario.VersaoSessao.Should().Be(1);
        (await _context.TokenRecuperacaoSenha.SingleAsync()).UsadoEm.Should().NotBeNull();
    }

    [Fact]
    public async Task Redefinir_TokenUsadoDeNovo_Recusa()
    {
        await _servico.SolicitarAsync("fulano@exemplo.com");
        var token = _email.UltimoToken();
        await _servico.RedefinirAsync(token, "senhaNova123");

        var act = () => _servico.RedefinirAsync(token, "outraSenha123");

        await act.Should().ThrowAsync<DomainExceptionValidation>().WithMessage(RecuperacaoSenhaOpcoes.MensagemLinkInvalido);
    }

    [Fact]
    public async Task Redefinir_TokenVencido_RecusaESenhaNaoMuda()
    {
        await _servico.SolicitarAsync("fulano@exemplo.com");
        var token = _email.UltimoToken();
        _relogio.Avancar(TimeSpan.FromMinutes(31));

        var act = () => _servico.RedefinirAsync(token, "senhaNova123");

        await act.Should().ThrowAsync<DomainExceptionValidation>().WithMessage(RecuperacaoSenhaOpcoes.MensagemLinkInvalido);
        var usuario = await _context.Usuario.AsNoTracking().SingleAsync();
        BCrypt.Net.BCrypt.Verify("senhaAntiga1", usuario.HashSenha).Should().BeTrue();
    }

    [Fact]
    public async Task Redefinir_TokenInexistente_Recusa()
    {
        var act = () => _servico.RedefinirAsync("nao-existe", "senhaNova123");

        await act.Should().ThrowAsync<DomainExceptionValidation>().WithMessage(RecuperacaoSenhaOpcoes.MensagemLinkInvalido);
    }

    [Fact]
    public async Task Redefinir_SenhaCurta_RecusaSemConsumirOToken()
    {
        await _servico.SolicitarAsync("fulano@exemplo.com");
        var token = _email.UltimoToken();

        var act = () => _servico.RedefinirAsync(token, "1234567");

        await act.Should().ThrowAsync<DomainExceptionValidation>().WithMessage(RecuperacaoSenhaOpcoes.MensagemSenhaCurta);
        (await _context.TokenRecuperacaoSenha.SingleAsync()).UsadoEm.Should().BeNull();
        await _servico.RedefinirAsync(token, "12345678");
    }
}
