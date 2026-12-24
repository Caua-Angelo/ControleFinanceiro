using ControleFinanceiro.Application.DTO.Categoria;
using ControleFinanceiro.Domain.Enums;
using ControleFinanceiro.Infraestructure.Data;
using ControleFinanceiro.Test.Support;
using FluentAssertions;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

/// <summary>Lançamento das vencidas ao listar as transações. Cada teste anda com o relógio.</summary>
public class GeracaoRecorrenciasTests
{
    private static DateTimeOffset Brasilia(int mes, int dia, int hora) => new(2026, mes, dia, hora, 0, 0, TimeSpan.FromHours(-3));

    [Fact]
    public async Task DoisMesesSemAbrir_LancaOsDoisEmCadaData()
    {
        using var factory = new RecorrenciasFactory();
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(factory);
        await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 6, 5)));

        factory.Relogio.Agora = Brasilia(8, 20, 12);

        (await RecorrenciaHelper.TransacoesAsync(client)).Select(t => t.Data)
            .Should().Equal(new DateOnly(2026, 6, 5), new DateOnly(2026, 7, 5), new DateOnly(2026, 8, 5));
        (await RecorrenciaHelper.TransacoesAsync(client)).Should().HaveCount(3, "listar de novo não repete");
    }

    [Fact]
    public async Task NoiteDaVespera_SoLancaDepoisDaMeiaNoiteDeBrasilia()
    {
        using var factory = new RecorrenciasFactory();
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(factory);
        await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 7, 5)));

        factory.Relogio.Agora = Brasilia(7, 4, 22);
        (await RecorrenciaHelper.TransacoesAsync(client)).Should().BeEmpty("em UTC já é dia 5, mas aqui ainda não");

        factory.Relogio.Agora = Brasilia(7, 5, 0);
        (await RecorrenciaHelper.TransacoesAsync(client)).Should().ContainSingle();
    }

    [Fact]
    public async Task TransacaoExcluida_NaoVoltaEOMesSeguinteEntra()
    {
        using var factory = new RecorrenciasFactory();
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(factory);
        await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 6, 5)));
        var junho = (await RecorrenciaHelper.TransacoesAsync(client)).Single();

        (await client.DeleteAsync($"/api/transacoes/{junho.Id}")).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await RecorrenciaHelper.TransacoesAsync(client)).Should().BeEmpty();

        factory.Relogio.Agora = Brasilia(7, 6, 12);
        (await RecorrenciaHelper.TransacoesAsync(client)).Should().ContainSingle().Which.Data.Should().Be(new DateOnly(2026, 7, 5));
    }

    [Fact]
    public async Task Pausada_NaoLanca()
    {
        using var factory = new RecorrenciasFactory();
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(factory);
        var criada = await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 7, 5)));
        await client.PatchAsync($"/api/recorrencias/{criada.Id}/pausar", null);

        factory.Relogio.Agora = Brasilia(7, 20, 12);

        (await RecorrenciaHelper.TransacoesAsync(client)).Should().BeEmpty();
    }

    [Fact]
    public async Task UmaComProblema_NaoDerrubaAListaNemAsOutras()
    {
        using var factory = new RecorrenciasFactory();
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(factory);
        var outraCategoria = await LimiteUsoHelper.CriarCategoriaAsync(factory, "Lazer");
        var quebrada = await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 7, 5)));
        var boa = await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(outraCategoria, new DateOnly(2026, 7, 5)));
        // A categoria vira de receita e deixa de combinar com uma despesa.
        using (var scope = factory.Services.CreateScope())
        {
            var db = scope.ServiceProvider.GetRequiredService<ApplicationDBContext>();
            db.Entry(await db.Categoria.SingleAsync(c => c.Id == categoria)).Property(c => c.Finalidade).CurrentValue = FinalidadeCategoria.Receita;
            await db.SaveChangesAsync();
        }

        factory.Relogio.Agora = Brasilia(7, 6, 12);

        (await RecorrenciaHelper.TransacoesAsync(client)).Should().ContainSingle().Which.RecorrenciaId.Should().Be(boa.Id);
        (await RecorrenciaHelper.RecorrenciasAsync(client)).Single(r => r.Id == quebrada.Id)
            .ProximaData.Should().Be(new DateOnly(2026, 7, 5), "ela tenta de novo depois");
    }

    [Fact]
    public async Task NoLimiteDeTransacoes_AListaContinuaRespondendo()
    {
        using var factory = new RecorrenciasComLimiteBaixoFactory();
        var (client, categoria, _) = await RecorrenciaHelper.CriarContaAsync(factory);
        await RecorrenciaHelper.CriarAsync(client, RecorrenciaHelper.Aluguel(categoria, new DateOnly(2026, 5, 5)));

        factory.Relogio.Agora = Brasilia(7, 6, 12);

        (await RecorrenciaHelper.TransacoesAsync(client)).Should().HaveCount(2);
    }

    [Fact]
    public async Task SoLancaAsDaPropriaConta()
    {
        using var factory = new RecorrenciasFactory();
        var dona = await RecorrenciaHelper.CriarContaAsync(factory);
        var outra = await RecorrenciaHelper.CriarContaAsync(factory);
        await RecorrenciaHelper.CriarAsync(dona.Client, RecorrenciaHelper.Aluguel(dona.CategoriaId, new DateOnly(2026, 7, 5)));

        factory.Relogio.Agora = Brasilia(7, 6, 12);

        (await RecorrenciaHelper.TransacoesAsync(outra.Client)).Should().BeEmpty();
        using (var scope = factory.Services.CreateScope())
            (await scope.ServiceProvider.GetRequiredService<ApplicationDBContext>().Transacao.CountAsync()).Should().Be(0);
        (await RecorrenciaHelper.TransacoesAsync(dona.Client)).Should().ContainSingle();
    }
}
