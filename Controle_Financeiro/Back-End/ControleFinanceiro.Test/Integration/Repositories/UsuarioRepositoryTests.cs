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

    private static Usuario Criar(string email) => new("Ana", new DateOnly(1999, 1, 1), email, "hash");

    private static ApplicationDBContext CriarContexto() =>
        new(new DbContextOptionsBuilder<ApplicationDBContext>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
}
