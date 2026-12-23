using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Test.Integration.Repositories;

public sealed class TokenConfirmacaoEmailRepositoryTests : IDisposable
{
    private static readonly DateTime Agora = new(2026, 12, 23, 10, 0, 0, DateTimeKind.Utc);

    private readonly ApplicationDBContext _context = new(new DbContextOptionsBuilder<ApplicationDBContext>()
        .UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
    private readonly TokenConfirmacaoEmailRepository _repo;

    public TokenConfirmacaoEmailRepositoryTests() => _repo = new(_context);

    public void Dispose() => _context.Dispose();

    private async Task<Usuario> UsuarioAsync(string email, DateTime? criadoEm = null, bool confirmado = false)
    {
        var usuario = new Usuario("Usuario Teste", new DateOnly(1990, 1, 1), email, "hash");
        if (criadoEm is not null) usuario.RegistrarCriacao(criadoEm.Value);
        if (confirmado) usuario.ConfirmarEmail(Agora);
        _context.Usuario.Add(usuario);
        await _context.SaveChangesAsync();
        return usuario;
    }

    private async Task<TokenConfirmacaoEmail> TokenAsync(Usuario usuario, string hash, DateTime criadoEm)
    {
        var token = new TokenConfirmacaoEmail(usuario.Id, hash, criadoEm, criadoEm.AddHours(24));
        await _repo.AddAsync(token);
        await _repo.SaveAsync();
        return token;
    }

    [Fact]
    public async Task GetByHashAsync_AchaPeloHashComOUsuario()
    {
        await TokenAsync(await UsuarioAsync("ana@test.local"), "abc", Agora);

        (await _repo.GetByHashAsync("abc"))!.Usuario.Email.Should().Be("ana@test.local");
        (await _repo.GetByHashAsync("outro")).Should().BeNull();
    }

    [Fact]
    public async Task Contagens_SeparamAContaDoTotal_ESoContamAJanela()
    {
        var ana = await UsuarioAsync("ana@test.local");
        var bia = await UsuarioAsync("bia@test.local");
        await TokenAsync(ana, "a", Agora.AddHours(-2));
        await TokenAsync(ana, "b", Agora.AddMinutes(-30));
        await TokenAsync(bia, "c", Agora.AddMinutes(-5));

        (await _repo.ContarDaContaDesdeAsync(ana.Id, Agora.AddHours(-1))).Should().Be(1);
        (await _repo.ContarDesdeAsync(Agora.AddHours(-1))).Should().Be(2);
        (await _repo.ContarDesdeAsync(Agora.AddDays(-1))).Should().Be(3);
    }

    [Fact]
    public async Task InvalidarAnteriores_NaoMexeNoAtualNemNosDeOutraConta()
    {
        var ana = await UsuarioAsync("ana@test.local");
        var bia = await UsuarioAsync("bia@test.local");
        var antigo = await TokenAsync(ana, "a", Agora.AddMinutes(-10));
        var deOutra = await TokenAsync(bia, "b", Agora.AddMinutes(-10));
        var atual = await TokenAsync(ana, "c", Agora);

        await _repo.InvalidarAnterioresAsync(atual, Agora);
        await _repo.SaveAsync();

        antigo.UsadoEm.Should().Be(Agora);
        atual.UsadoEm.Should().BeNull();
        deOutra.UsadoEm.Should().BeNull();
    }

    [Fact]
    public async Task ApagarContasAbandonadas_SoApagaContaNovaVelhaSemConfirmarESemDados()
    {
        await UsuarioAsync("abandonada@test.local", Agora.AddDays(-8));
        await UsuarioAsync("recente@test.local", Agora.AddDays(-6));
        await UsuarioAsync("confirmada@test.local", Agora.AddDays(-8), confirmado: true);
        await UsuarioAsync("antiga@test.local");
        var comDados = await UsuarioAsync("comdados@test.local", Agora.AddDays(-8));
        _context.Cartao.Add(new Cartao("Cartao", "imagem.png", 3, 10, comDados));
        await _context.SaveChangesAsync();

        (await _repo.ApagarContasAbandonadasAsync(Agora.AddDays(-7))).Should().Be(1);

        (await _context.Usuario.Select(u => u.Email).ToListAsync()).Should().BeEquivalentTo(
            "recente@test.local", "confirmada@test.local", "antiga@test.local", "comdados@test.local");
    }
}
