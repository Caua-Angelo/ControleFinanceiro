using ControleFinanceiro.Application.DTO.Meta;
using FluentAssertions;
using Microsoft.AspNetCore.Hosting;
using System.Net;
using System.Net.Http.Json;

namespace ControleFinanceiro.Test.Integration.Controllers;

public class MetaControllerTests : IClassFixture<MetaControllerTests.Factory>
{
    public class Factory : CustomWebApplicationFactory
    {
        protected override void ConfigureWebHost(IWebHostBuilder builder)
        {
            base.ConfigureWebHost(builder);
            builder.UseSetting("LimitesUso:Metas", "2");
        }
    }

    private const string Rota = "/api/metas";
    private readonly Factory _factory;

    public MetaControllerTests(Factory factory) => _factory = factory;

    private async Task<HttpClient> CriarContaAsync() =>
        (await LimiteUsoHelper.CriarContaAsync(_factory, "203.0.113.220")).Client;

    private static async Task<List<MetaDTO>> ListarAsync(HttpClient client) =>
        (await client.GetFromJsonAsync<List<MetaDTO>>(Rota))!;

    private static async Task<MetaDTO> CriarAsync(HttpClient client, string nome = "Viagem", DateOnly? prazo = null)
    {
        var resposta = await client.PostAsJsonAsync(Rota, new MetaSalvarDTO { Nome = nome, Valor = 2000m, Prazo = prazo });
        resposta.StatusCode.Should().Be(HttpStatusCode.Created);
        return (await resposta.Content.ReadFromJsonAsync<MetaDTO>())!;
    }

    private static Task<HttpResponseMessage> AlterarAsync(HttpClient client, int id, MetaSalvarDTO dto) =>
        client.PutAsJsonAsync($"{Rota}/{id}", dto);

    [Fact]
    public async Task SemToken_Retorna401() =>
        (await _factory.CreateClient().GetAsync(Rota)).StatusCode.Should().Be(HttpStatusCode.Unauthorized);

    [Fact]
    public async Task CriarAlterarEExcluir()
    {
        var client = await CriarContaAsync();
        var prazo = DateOnly.FromDateTime(DateTime.UtcNow).AddMonths(6);

        var meta = await CriarAsync(client, prazo: prazo);
        meta.Should().BeEquivalentTo(new { Nome = "Viagem", Valor = 2000m, Guardado = 0m, Prazo = new DateOnly(prazo.Year, prazo.Month, 1) });

        var alterar = await AlterarAsync(client, meta.Id, new MetaSalvarDTO { Nome = "Férias", Valor = 3000m, Guardado = 700m });
        alterar.StatusCode.Should().Be(HttpStatusCode.OK);
        (await ListarAsync(client)).Should().ContainSingle()
            .Which.Should().BeEquivalentTo(new MetaDTO { Id = meta.Id, Nome = "Férias", Valor = 3000m, Guardado = 700m, Desde = meta.Desde });

        (await client.DeleteAsync($"{Rota}/{meta.Id}")).StatusCode.Should().Be(HttpStatusCode.NoContent);
        (await ListarAsync(client)).Should().BeEmpty();
        (await client.DeleteAsync($"{Rota}/{meta.Id}")).StatusCode.Should().Be(HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task Criar_ContaDesdeOMesAtual_ComOQueJaEstavaGuardado()
    {
        var client = await CriarContaAsync();

        var resposta = await client.PostAsJsonAsync(Rota, new MetaSalvarDTO { Nome = "Reserva", Valor = 1500m, Guardado = 300.50m });

        var hoje = DateOnly.FromDateTime(DateTime.UtcNow.AddHours(-3));
        (await resposta.Content.ReadFromJsonAsync<MetaDTO>()).Should()
            .BeEquivalentTo(new { Guardado = 300.50m, Desde = new DateOnly(hoje.Year, hoje.Month, 1) });
    }

    [Fact]
    public async Task Alterar_SemGuardadoNemPosicao_MantemOsDois()
    {
        var client = await CriarContaAsync();
        var viagem = await CriarAsync(client);
        await CriarAsync(client, "Carro");
        await AlterarAsync(client, viagem.Id, new MetaSalvarDTO { Nome = "Viagem", Valor = 2000m, Guardado = 700m });

        await AlterarAsync(client, viagem.Id, new MetaSalvarDTO { Nome = "Férias", Valor = 2000m });

        var metas = await ListarAsync(client);
        metas.Select(m => m.Nome).Should().Equal("Férias", "Carro");
        metas[0].Guardado.Should().Be(700m);
    }

    [Theory]
    [InlineData(1, "Carro", "Viagem")]
    [InlineData(2, "Viagem", "Carro")]
    [InlineData(-5, "Carro", "Viagem")]
    [InlineData(99, "Viagem", "Carro")]
    public async Task Posicao_MudaAOrdem_AoAlterarEAoCriar(int posicao, string primeira, string segunda)
    {
        var client = await CriarContaAsync();
        await CriarAsync(client);
        var carro = await CriarAsync(client, "Carro");

        await AlterarAsync(client, carro.Id, new MetaSalvarDTO { Nome = "Carro", Valor = 10m, Posicao = posicao });
        (await ListarAsync(client)).Select(m => m.Nome).Should().Equal(primeira, segunda);

        await client.DeleteAsync($"{Rota}/{carro.Id}");
        await client.PostAsJsonAsync(Rota, new MetaSalvarDTO { Nome = "Carro", Valor = 10m, Posicao = posicao });
        (await ListarAsync(client)).Select(m => m.Nome).Should().Equal(primeira, segunda);
    }

    [Fact]
    public async Task GuardadoNegativo_OuPrazoNoPassado_Retorna400ENadaMuda()
    {
        var client = await CriarContaAsync();
        var meta = await CriarAsync(client);

        var alterar = await AlterarAsync(client, meta.Id, new MetaSalvarDTO { Nome = "Outra", Valor = 10m, Guardado = -1m });
        alterar.StatusCode.Should().Be(HttpStatusCode.BadRequest);
        (await LimiteUsoHelper.MensagemAsync(alterar)).Should().Be("O valor já guardado não pode ser negativo.");

        var criar = await client.PostAsJsonAsync(Rota, new MetaSalvarDTO { Nome = "Carro", Valor = 10m, Prazo = new DateOnly(2020, 1, 1) });
        criar.StatusCode.Should().Be(HttpStatusCode.BadRequest);

        (await ListarAsync(client)).Should().ContainSingle().Which.Nome.Should().Be("Viagem");
    }

    [Fact]
    public async Task NoLimite_RecusaAProxima_MasAindaDeixaAlterar()
    {
        var client = await CriarContaAsync();
        var primeira = await CriarAsync(client);
        await CriarAsync(client, "Carro");

        var resposta = await client.PostAsJsonAsync(Rota, new MetaSalvarDTO { Nome = "Casa", Valor = 10m });

        resposta.StatusCode.Should().Be(HttpStatusCode.Conflict);
        (await LimiteUsoHelper.MensagemAsync(resposta)).Should().Be("Você chegou ao limite de 2 metas. Exclua alguma para criar outra.");
        (await ListarAsync(client)).Should().HaveCount(2);
        (await AlterarAsync(client, primeira.Id, new MetaSalvarDTO { Nome = "Férias", Valor = 10m })).StatusCode.Should().Be(HttpStatusCode.OK);
    }
}
