using ControleFinanceiro.Application.Interfaces;
using ControleFinanceiro.Application.Services;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Domain.Validation;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Test.Unit.Services;

public sealed class ConfirmacaoEmailServiceTests : IDisposable
{
    private readonly ApplicationDBContext _context = new(new DbContextOptionsBuilder<ApplicationDBContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
    private readonly EmailSenderFalso _email = new();
    private readonly RelogioFixo _relogio = new(new DateTimeOffset(2026, 12, 23, 10, 0, 0, TimeSpan.Zero));
    private readonly ListaLogger<ConfirmacaoEmailService> _logger = new();
    private readonly ConfirmacaoEmailOpcoes _opcoes = new();
    private readonly ConfirmacaoEmailService _servico;
    private readonly Usuario _usuario;

    public ConfirmacaoEmailServiceTests()
    {
        _usuario = NovaConta("fulano@exemplo.com");
        _servico = new ConfirmacaoEmailService(
            new UsuarioRepository(_context),
            new TokenConfirmacaoEmailRepository(_context),
            new TokenRecuperacaoSenhaRepository(_context),
            _email,
            _opcoes,
            new RecuperacaoSenhaOpcoes { FrontendBaseUrl = "https://site.test/" },
            _relogio,
            _logger);
    }

    public void Dispose() => _context.Dispose();

    private Usuario NovaConta(string email)
    {
        var usuario = new Usuario("Fulano", new DateOnly(1990, 1, 1), email, "hash");
        usuario.RegistrarCriacao(_relogio.Agora.UtcDateTime);
        _context.Usuario.Add(usuario);
        _context.SaveChanges();
        return usuario;
    }

    [Fact]
    public async Task Enviar_MandaOLinkEGuardaSoOHashPor24Horas()
    {
        (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.Enviado);

        _email.Enviados.Should().ContainSingle().Which.Link.Should().StartWith("https://site.test/confirmar-email#token=");
        var token = _email.UltimoToken();
        var registro = await _context.TokenConfirmacaoEmail.SingleAsync();
        token.Length.Should().BeGreaterThanOrEqualTo(43);
        registro.HashToken.Should().NotBe(token).And.Be(TokenDeEmail.CalcularHash(token));
        registro.ExpiraEm.Should().Be(_relogio.Agora.UtcDateTime.AddHours(24));
    }

    [Fact]
    public async Task Enviar_QuartoPedidoNaHora_NaoEnvia_EVoltaAEnviarDepois()
    {
        for (var i = 0; i < 3; i++)
            (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.Enviado);

        (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.MuitosPedidos);
        _email.Enviados.Should().HaveCount(3);

        _relogio.Avancar(TimeSpan.FromMinutes(61));
        (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.Enviado);
    }

    [Fact]
    public async Task Enviar_SextoPedidoNoDia_NaoEnvia_EVoltaAEnviarNoDiaSeguinte()
    {
        for (var i = 0; i < 5; i++)
        {
            (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.Enviado);
            _relogio.Avancar(TimeSpan.FromHours(2));
        }

        (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.MuitosPedidosNoDia);
        (await _servico.EnviarAsync(NovaConta("outra@exemplo.com").Id)).Should().Be(ResultadoEnvioConfirmacao.Enviado);

        _relogio.Avancar(TimeSpan.FromHours(15));
        (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.Enviado);
    }

    [Fact]
    public async Task Enviar_TetoDiarioAtingido_NaoEnviaERegistraNoLog()
    {
        _opcoes.LimiteDiario = 2;
        await _servico.EnviarAsync(NovaConta("a@exemplo.com").Id);
        await _servico.EnviarAsync(NovaConta("b@exemplo.com").Id);

        (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.Indisponivel);

        _email.Enviados.Should().HaveCount(2);
        _logger.Tudo.Should().Contain("Teto diário");

        _relogio.Avancar(TimeSpan.FromHours(25));
        (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.Enviado);
    }

    [Fact]
    public async Task Enviar_ContaJaConfirmada_NaoEnviaNada()
    {
        _usuario.ConfirmarEmail(_relogio.Agora.UtcDateTime);
        await _context.SaveChangesAsync();

        (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.JaConfirmado);
        _email.Enviados.Should().BeEmpty();
    }

    [Fact]
    public async Task Enviar_ProvedorForaDoAr_NaoGastaOLimite_EOLinkAnteriorContinuaValendo()
    {
        await _servico.EnviarAsync(_usuario.Id);
        var token = _email.UltimoToken();

        _email.Falhar = true;
        for (var i = 0; i < 3; i++)
            (await _servico.EnviarAsync(_usuario.Id)).Should().Be(ResultadoEnvioConfirmacao.Indisponivel);
        _logger.Tudo.Should().Contain("SmtpException").And.NotContain("fulano@exemplo.com").And.NotContain("token=");

        await _servico.ConfirmarAsync(token);
        _usuario.EmailConfirmadoEm.Should().NotBeNull();
    }

    [Fact]
    public async Task Confirmar_LinkValido_ConfirmaUmaVezSo()
    {
        await _servico.EnviarAsync(_usuario.Id);
        var token = _email.UltimoToken();

        await _servico.ConfirmarAsync(token);

        _usuario.EmailConfirmadoEm.Should().Be(_relogio.Agora.UtcDateTime);
        await RecusadoAsync(token);
    }

    [Fact]
    public async Task Confirmar_LinkVencidoSubstituidoOuInexistente_Recusa()
    {
        await _servico.EnviarAsync(_usuario.Id);
        var substituido = _email.UltimoToken();
        await _servico.EnviarAsync(_usuario.Id);
        var ultimo = _email.UltimoToken();

        await RecusadoAsync(substituido);
        await RecusadoAsync("inexistente");
        await RecusadoAsync("");
        await RecusadoAsync(null!);

        _relogio.Avancar(TimeSpan.FromHours(24));
        await RecusadoAsync(ultimo);
        _usuario.EmailConfirmadoEm.Should().BeNull();
    }

    [Fact]
    public async Task ProcessarCadastro_EnviaOLink_EApagaAContaNovaAbandonada()
    {
        _relogio.Avancar(TimeSpan.FromDays(8));
        NovaConta("nova@exemplo.com");

        await _servico.ProcessarCadastroAsync("nova@exemplo.com");

        _email.Enviados.Should().ContainSingle().Which.Destinatario.Should().Be("nova@exemplo.com");
        (await _context.Usuario.Select(u => u.Email).ToListAsync()).Should().Equal("nova@exemplo.com");
    }

    [Fact]
    public async Task Troca_LinkVencidoOuSubstituido_DeixaOEmailAntigo()
    {
        await PrepararSenhaAsync();
        await _servico.SolicitarTrocaAsync(_usuario.Id, "errado@exemplo.com", "senha1234");
        var substituido = _email.UltimoToken();
        await _servico.SolicitarTrocaAsync(_usuario.Id, "novo@exemplo.com", "senha1234");
        var ultimo = _email.UltimoToken();

        await RecusadoAsync(substituido);
        _relogio.Avancar(TimeSpan.FromHours(24));
        await RecusadoAsync(ultimo);

        _usuario.Email.Should().Be("fulano@exemplo.com");
        _email.AvisosDeTroca.Should().BeEmpty();
    }

    [Fact]
    public async Task Troca_FalhaNoAviso_NaoDesfazATroca_ENaoRegistraOsEmails()
    {
        await PrepararSenhaAsync();
        await _servico.SolicitarTrocaAsync(_usuario.Id, "novo@exemplo.com", "senha1234");
        _email.FalharAviso = true;

        await _servico.ConfirmarAsync(_email.UltimoToken());

        _usuario.Email.Should().Be("novo@exemplo.com");
        _logger.Tudo.Should().Contain("SmtpException").And.NotContain("@exemplo.com");
    }

    private async Task PrepararSenhaAsync()
    {
        _usuario.AlterarSenha(BCrypt.Net.BCrypt.HashPassword("senha1234"));
        _usuario.ConfirmarEmail(_relogio.Agora.UtcDateTime);
        await _context.SaveChangesAsync();
    }

    private async Task RecusadoAsync(string token)
    {
        var confirmar = () => _servico.ConfirmarAsync(token);
        await confirmar.Should().ThrowAsync<DomainExceptionValidation>()
            .WithMessage(ConfirmacaoEmailOpcoes.MensagemLinkInvalido);
    }
}
