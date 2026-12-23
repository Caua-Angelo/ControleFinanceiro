using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Domain.Models;
using ControleFinanceiro.Infra.Data.Repositories;
using ControleFinanceiro.Infraestructure.Data;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;

namespace ControleFinanceiro.Test.Integration.Repositories;

public class UsuarioRepositoryTests
{
    [Fact]
    public async Task GetByEmail_AchaContaAntigaGravadaComMaiusculas()
    {
        await using var context = CriarContexto();
        var usuario = Criar("ana@teste.com");
        context.Add(usuario);
        // Simula um registro anterior à regra de gravar em minúsculas.
        context.Entry(usuario).Property(u => u.Email).CurrentValue = "Ana@Teste.com";
        await context.SaveChangesAsync();

        var encontrado = await new UsuarioRepository(context).GetByEmailAsync(" ANA@teste.com ");

        encontrado!.Id.Should().Be(usuario.Id);
    }

    [Fact]
    public async Task GetByEmail_ComContasRepetidas_DevolveSempreAMaisAntiga()
    {
        await using var context = CriarContexto();
        var antiga = Criar("ana@teste.com");
        context.Add(antiga);
        await context.SaveChangesAsync();
        context.Add(Criar("ana@teste.com"));
        await context.SaveChangesAsync();

        var encontrado = await new UsuarioRepository(context).GetByEmailAsync("ana@teste.com");

        encontrado!.Id.Should().Be(antiga.Id);
    }

    [Fact]
    public async Task BuscarUsuario_NaoCarregaAsTransacoes()
    {
        var banco = Guid.NewGuid().ToString();
        int id;
        await using (var context = CriarContexto(banco))
        {
            var usuario = Criar("ana@teste.com");
            var categoria = new Categoria("Mercado", FinalidadeCategoria.Despesa);
            context.Add(new Transacao("Feira", 10m, TipoTransacao.Despesa, categoria, usuario, new DateOnly(2026, 1, 1)));
            await context.SaveChangesAsync();
            id = usuario.Id;
        }

        await using var outro = CriarContexto(banco);
        var repositorio = new UsuarioRepository(outro);

        (await repositorio.GetByIdAsync(id))!.Transacao.Should().BeEmpty();
        (await repositorio.GetByEmailAsync("ana@teste.com"))!.Transacao.Should().BeEmpty();
    }

    private static Usuario Criar(string email) => new("Ana", new DateOnly(1999, 1, 1), email, "hash");

    private static ApplicationDBContext CriarContexto(string? banco = null) =>
        new(new DbContextOptionsBuilder<ApplicationDBContext>().UseInMemoryDatabase(banco ?? Guid.NewGuid().ToString()).Options);
}
